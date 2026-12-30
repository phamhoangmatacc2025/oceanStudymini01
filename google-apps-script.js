function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || "";
  var callback = (e && e.parameter && e.parameter.callback) || "";
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  function out(obj) {
    var json = JSON.stringify(obj);
    if (callback) {
      return ContentService.createTextOutput(callback + "(" + json + ");").setMimeType(
        ContentService.MimeType.JAVASCRIPT
      );
    }
    return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "getState") {
    var stateSheet = ss.getSheetByName("CloudState");
    if (!stateSheet || stateSheet.getLastRow() < 2) {
      return out({ ok: true, hasData: false });
    }
    var row = stateSheet.getRange(2, 1, 1, 2).getValues()[0];
    var updatedAt = Number(row[0] || 0);
    var chunksCount = Number(row[1] || 0);
    var jsonStr = "";
    if (chunksCount > 0) {
      var chunkRows = stateSheet.getRange(3, 1, chunksCount, 1).getValues();
      for (var c = 0; c < chunkRows.length; c++) {
        jsonStr += String(chunkRows[c][0] || "");
      }
    }
    return out({ ok: true, hasData: Boolean(jsonStr), updatedAt: updatedAt, stateJson: jsonStr });
  }

  if (action === "checkOrder") {
    var orderCode = String((e.parameter && e.parameter.orderCode) || "").trim().toUpperCase();
    var expectedAmount = Number((e.parameter && e.parameter.amount) || 0);
    var sepayToken = PropertiesService.getScriptProperties().getProperty("SEPAY_API_TOKEN") || "";
    var status = "PENDING";

    var sheet = ss.getSheetByName("DonHang");
    if (sheet && orderCode) {
      var rows = sheet.getDataRange().getValues();
      for (var i = rows.length - 1; i >= 1; i--) {
        if (String(rows[i][1] || "").trim().toUpperCase() === orderCode) {
          status = String(rows[i][4] || "PENDING");
          break;
        }
      }
    }

    if (status !== "PAID" && orderCode) {
      var hookSheet = ss.getSheetByName("SePayWebhook");
      if (hookSheet) {
        var hRows = hookSheet.getDataRange().getValues();
        for (var j = hRows.length - 1; j >= 1; j--) {
          var hType = String(hRows[j][3] || "");
          var hAmount = Number(hRows[j][4] || 0);
          var hContent = String(hRows[j][5] || "").toUpperCase();
          if ((!hType || hType === "in") && hContent.indexOf(orderCode) !== -1 && hAmount >= expectedAmount) {
            status = "PAID";
            break;
          }
        }
      }
    }

    if (status !== "PAID" && orderCode && sepayToken) {
      try {
        var resp = UrlFetchApp.fetch("https://my.sepay.vn/userapi/transactions/list?limit=20", {
          method: "get",
          headers: { Authorization: "Bearer " + sepayToken },
          muteHttpExceptions: true
        });
        if (resp.getResponseCode() === 200) {
          var apiData = JSON.parse(resp.getContentText() || "{}");
          var txs = apiData.transactions || [];
          for (var k = 0; k < txs.length; k++) {
            var tx = txs[k];
            var amountIn = Number(tx.amount_in || 0);
            var txContent = String(tx.transaction_content || "").toUpperCase();
            if (amountIn >= expectedAmount && txContent.indexOf(orderCode) !== -1) {
              status = "PAID";
              break;
            }
          }
        }
      } catch (err) { }
    }

    return out({ ok: true, orderCode: orderCode, status: status });
  }

  return out({ ok: true, service: "OceanStudy Mini Webhook" });
}

function doPost(e) {
  var data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  if (data.action === "saveSepayToken") {
    var token = String(data.token || "").trim();
    if (token) {
      PropertiesService.getScriptProperties().setProperty("SEPAY_API_TOKEN", token);
    }
    return jsonResponse({ ok: true, action: "saveSepayToken" });
  }

  if (data.action === "syncState") {
    var stateSheet = ss.getSheetByName("CloudState") || ss.insertSheet("CloudState");
    var rawJson = String(data.stateJson || "");
    var chunkSize = 40000;
    var chunks = [];
    for (var pos = 0; pos < rawJson.length; pos += chunkSize) {
      chunks.push([rawJson.substring(pos, pos + chunkSize)]);
    }
    stateSheet.clearContents();
    stateSheet.getRange(1, 1, 1, 2).setValues([["updatedAt", "chunksCount"]]);
    stateSheet.getRange(2, 1, 1, 2).setValues([[Number(data.updatedAt || Date.now()), chunks.length]]);
    if (chunks.length > 0) {
      stateSheet.getRange(3, 1, chunks.length, 1).setValues(chunks);
    }
    return jsonResponse({ ok: true, action: "syncState" });
  }

  if (data.action === "saveUser") {
    var userSheet = ss.getSheetByName("TaiKhoan") || ss.insertSheet("TaiKhoan");
    if (userSheet.getLastRow() === 0) {
      userSheet.appendRow(["Thời gian", "Họ tên", "Tên đăng nhập", "Mật khẩu", "Ghi chú"]);
    }
    userSheet.appendRow([new Date(), data.name || "", data.username || "", data.password || "", data.note || ""]);
    return jsonResponse({ ok: true, action: "saveUser" });
  }

  if (data.action === "uploadReceipt") {
    var folder = data.folderId ? DriveApp.getFolderById(data.folderId) : DriveApp.getRootFolder();
    var blob = Utilities.newBlob(
      Utilities.base64Decode(data.base64Data),
      data.mimeType || "image/png",
      data.fileName || "bill.png"
    );
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.ViewPermission.VIEW);
    var paySheet = ss.getSheetByName("AnhThanhToan") || ss.insertSheet("AnhThanhToan");
    if (paySheet.getLastRow() === 0) {
      paySheet.appendRow(["Thời gian", "Mã đơn", "Nội dung", "Số tiền", "Link ảnh Google Drive"]);
    }
    paySheet.appendRow([new Date(), data.orderCode || "", data.title || "", data.amount || 0, file.getUrl()]);
    return jsonResponse({ ok: true, action: "uploadReceipt", url: file.getUrl() });
  }

  if (data.action === "createOrder") {
    var orderSheet = ss.getSheetByName("DonHang") || ss.insertSheet("DonHang");
    if (orderSheet.getLastRow() === 0) {
      orderSheet.appendRow(["Thời gian", "Mã đơn", "Nội dung", "Số tiền", "Trạng thái", "Mã GD SePay"]);
    }
    orderSheet.appendRow([new Date(), String(data.orderCode || "").toUpperCase(), data.title || "", Number(data.amount || 0), "PENDING", ""]);
    return jsonResponse({ ok: true, action: "createOrder" });
  }

  if (data.transferType !== undefined || data.transferAmount !== undefined || data.gateway !== undefined) {
    var hookSheet = ss.getSheetByName("SePayWebhook") || ss.insertSheet("SePayWebhook");
    if (hookSheet.getLastRow() === 0) {
      hookSheet.appendRow(["Thời gian", "Mã GD", "Ngân hàng", "Loại", "Số tiền", "Nội dung CK"]);
    }
    hookSheet.appendRow([new Date(), data.id || "", data.gateway || "", data.transferType || "", Number(data.transferAmount || 0), data.content || ""]);

    if (!data.transferType || data.transferType === "in") {
      var transferAmount = Number(data.transferAmount || 0);
      var text = (String(data.code || "") + " " + String(data.content || "")).toUpperCase();
      var orders = ss.getSheetByName("DonHang");
      if (orders) {
        var rows = orders.getDataRange().getValues();
        for (var i = rows.length - 1; i >= 1; i--) {
          var rowCode = String(rows[i][1] || "").trim().toUpperCase();
          var rowAmount = Number(rows[i][3] || 0);
          var rowStatus = String(rows[i][4] || "");
          if (rowStatus === "PENDING" && rowCode && text.indexOf(rowCode) !== -1 && transferAmount >= rowAmount) {
            orders.getRange(i + 1, 5).setValue("PAID");
            orders.getRange(i + 1, 6).setValue(String(data.id || "SEPAY"));
            break;
          }
        }
      }
    }
    return jsonResponse({ success: true });
  }

  return jsonResponse({ ok: true });
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
// === HET CODE ===