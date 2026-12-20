const CONFIG = {
  spreadsheetName: "Farewell Website Messages",
    pageOrigin: "https://gopichand-v.github.io"
    };

    function setupResponseSheet() {
      const properties = PropertiesService.getScriptProperties();
        const existingId = properties.getProperty("RESPONSES_SHEET_ID");

          if (existingId) {
              const existing = SpreadsheetApp.openById(existingId);
                  console.log("Using response spreadsheet: " + existing.getUrl());
                      return existingId;
                        }

                          const spreadsheet = SpreadsheetApp.create(CONFIG.spreadsheetName);
                            const sheet = spreadsheet.getSheets()[0];
                              sheet.setName("Messages");
                                sheet.getRange(1, 1, 1, 3).setValues([["Timestamp", "Name", "Message"]]);
                                  sheet.getRange(1, 1, 1, 3).setFontWeight("bold");
                                    sheet.setFrozenRows(1);
                                      properties.setProperty("RESPONSES_SHEET_ID", spreadsheet.getId());
                                        console.log("Created private response spreadsheet: " + spreadsheet.getUrl());
                                          return spreadsheet.getId();
                                          }

                                          function authorizeEmailNotifications() {
                                            const remainingRecipients = MailApp.getRemainingDailyQuota();
                                              console.log("Email notifications are authorized. Remaining daily recipient quota: " + remainingRecipients);
                                                return remainingRecipients;
                                                }

                                                function doGet() {
                                                  return ContentService.createTextOutput("Farewell message endpoint is ready.");
                                                  }

                                                  function doPost(event) {
                                                    const parameters = event && event.parameter ? event.parameter : {};
                                                      const submissionId = String(parameters.submissionId || "");
                                                        const name = String(parameters.name || "").trim();
                                                          const message = String(parameters.message || "").trim();

                                                            if (parameters.website) {
                                                                return createResultResponse(submissionId, false, "Please try again.");
                                                                  }
                                                                    if (!/^[a-zA-Z0-9-]{20,80}$/.test(submissionId)) {
                                                                        return createResultResponse(submissionId, false, "This submission could not be verified. Please refresh the page and try again.");
                                                                          }
                                                                            if (!name || name.length > 100) {
                                                                                return createResultResponse(submissionId, false, "Please enter a name of 100 characters or fewer.");
                                                                                  }
                                                                                    if (!message || message.length > 5000) {
                                                                                        return createResultResponse(submissionId, false, "Please enter a message of 5,000 characters or fewer.");
                                                                                          }

                                                                                            const cache = CacheService.getScriptCache();
                                                                                              const lock = LockService.getScriptLock();
                                                                                                let lockAcquired = false;

                                                                                                  try {
                                                                                                      lock.waitLock(5000);
                                                                                                          lockAcquired = true;
                                                                                                          
                                                                                                              if (cache.get("submission:" + submissionId)) {
                                                                                                                    return createResultResponse(submissionId, false, "This message has already been processed.");
                                                                                                                        }
                                                                                                                        
                                                                                                                            const spreadsheetId = PropertiesService.getScriptProperties().getProperty("RESPONSES_SHEET_ID");
                                                                                                                                if (!spreadsheetId) {
                                                                                                                                      throw new Error("Response spreadsheet is not configured. Run setupResponseSheet first.");
                                                                                                                                          }
                                                                                                                                          
                                                                                                                                              const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
                                                                                                                                                  const sheet = spreadsheet.getSheetByName("Messages");
                                                                                                                                                      if (!sheet) {
                                                                                                                                                            throw new Error("Messages sheet is missing.");
                                                                                                                                                                }
                                                                                                                                                                
                                                                                                                                                                    sheet.appendRow([new Date(), safeSheetValue(name), safeSheetValue(message)]);
                                                                                                                                                                        cache.put("submission:" + submissionId, "saved", 21600);
                                                                                                                                                                          } catch (error) {
                                                                                                                                                                              if (lockAcquired) {
                                                                                                                                                                                    cache.remove("submission:" + submissionId);
                                                                                                                                                                                        }
                                                                                                                                                                                            console.error("Could not save farewell message: " + error.message);
                                                                                                                                                                                                return createResultResponse(submissionId, false, "Your message couldn’t be saved. It’s still here—please try again shortly.");
                                                                                                                                                                                                  } finally {
                                                                                                                                                                                                      if (lockAcquired) {
                                                                                                                                                                                                            lock.releaseLock();
                                                                                                                                                                                                                }
                                                                                                                                                                                                                  }
                                                                                                                                                                                                                  
                                                                                                                                                                                                                    const recipient = Session.getEffectiveUser().getEmail();
                                                                                                                                                                                                                      if (!recipient) {
                                                                                                                                                                                                                          console.error("The deployed script could not determine the owner's email address.");
                                                                                                                                                                                                                              return createResultResponse(submissionId, true, "Your message was saved, but the email notification could not be sent.", false);
                                                                                                                                                                                                                                }
                                                                                                                                                                                                                                
                                                                                                                                                                                                                                  try {
                                                                                                                                                                                                                                      const emailName = name.replace(/[\r\n]+/g, " ");
                                                                                                                                                                                                                                          MailApp.sendEmail({
                                                                                                                                                                                                                                                to: recipient,
                                                                                                                                                                                                                                                      subject: "A new farewell message from " + emailName,
                                                                                                                                                                                                                                                            body: "Name: " + name + "\n\nMessage:\n" + message
                                                                                                                                                                                                                                                                });
                                                                                                                                                                                                                                                                    return createResultResponse(submissionId, true, "Message sent. Thank you for reaching out!", true);
                                                                                                                                                                                                                                                                      } catch (error) {
                                                                                                                                                                                                                                                                          console.error("Message was saved, but its email notification failed: " + error.message);
                                                                                                                                                                                                                                                                              return createResultResponse(submissionId, true, "Your message was saved, but the email notification could not be sent.", false);
                                                                                                                                                                                                                                                                                }
                                                                                                                                                                                                                                                                                }
                                                                                                                                                                                                                                                                                
                                                                                                                                                                                                                                                                                function safeSheetValue(value) {
                                                                                                                                                                                                                                                                                  return /^[=+\-@]/.test(value) ? "'" + value : value;
                                                                                                                                                                                                                                                                                  }
                                                                                                                                                                                                                                                                                  
                                                                                                                                                                                                                                                                                  function createResultResponse(submissionId, ok, message, notificationSent) {
                                                                                                                                                                                                                                                                                    const result = JSON.stringify({
                                                                                                                                                                                                                                                                                        source: "tcs-farewell-message",
                                                                                                                                                                                                                                                                                            submissionId: submissionId,
                                                                                                                                                                                                                                                                                                ok: ok,
                                                                                                                                                                                                                                                                                                    message: message,
                                                                                                                                                                                                                                                                                                        notificationSent: typeof notificationSent === "boolean" ? notificationSent : null
                                                                                                                                                                                                                                                                                                          }).replace(/</g, "\\u003c");
                                                                                                                                                                                                                                                                                                          
                                                                                                                                                                                                                                                                                                            const html = "<!doctype html><html><head><meta charset=\"utf-8\"></head><body><script>"
                                                                                                                                                                                                                                                                                                                + "window.top.postMessage(" + result + ", \"" + CONFIG.pageOrigin + "\");"
                                                                                                                                                                                                                                                                                                                    + "</script></body></html>";
                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                      return HtmlService.createHtmlOutput(html)
                                                                                                                                                                                                                                                                                                                          .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
                                                                                                                                                                                                                                                                                                                          }
