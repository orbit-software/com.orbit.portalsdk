var LIB = {

  //----------------------------------------
  //-- Answers
  //----------------------------------------

  // Every call that takes a callback is answered once, in call order per method, a failed one
  // too. Internal.cs keeps a queue of the calls of each method still waiting and answers the
  // oldest, so a call never takes another's answer and none waits forever: before, a second call
  // replaced the first's completion and a rejected promise called nothing back.
  $PortalBridge: {
    chains: {},

    // start() calls the SDK now, so the request leaves at once; only the answers wait their turn.
    answerInOrder: function(method, start, answer) {
      var result = new Promise(function(resolve) { resolve(start()); });
      var previous = PortalBridge.chains[method] || Promise.resolve();
      var answered = previous.then(function() {
        return result.then(
          function(value) { answer(value, true); },
          function(error) {
            console.warn('[PortalSDK] ' + method + ' failed', error);
            answer(null, false);
          });
      });
      // An answer that throws must not stop the answers after it.
      PortalBridge.chains[method] = answered.catch(function() {});
    },

    // A UTF-8 copy for Unity, or 0 (null in C#) for no string.
    string: function(str) {
      if (str === null || str === undefined) return 0;
      var bufferSize = lengthBytesUTF8(str) + 1;
      var buffer = _malloc(bufferSize);
      stringToUTF8(str, buffer, bufferSize);
      return buffer;
    },
  },

  //----------------------------------------
  //-- Startup Events
  //----------------------------------------
  
  gameReady: function() {
    return window.PortalSDK.gameReady();
  },

  //----------------------------------------
  //-- Advertisement
  //----------------------------------------
  
  isAdEnabled: function(cb) {
    PortalBridge.answerInOrder('isAdEnabled', function() { return window.PortalSDK.isAdEnabled(); },
      function(response) { dynCall_vi(cb, response === true); });
  },
  isAdRunning: function() {
    console.log('[PortalSDK] isAdRunning obsolete');
    return false;
  },
  reloadAd: function() {
    console.log('[PortalSDK] reloadAd obsolete');
  },
  requestAd: function(placement, cb) {
    var placementId = UTF8ToString(placement);
    PortalBridge.answerInOrder('requestAd',
      function() { return window.PortalSDK.requestAd(placementId ? { placementId: placementId } : {}); },
      function(response) { dynCall_vi(cb, response === true); });
  },
  requestRewardAd: function(placement, cb) {
    var placementId = UTF8ToString(placement);
    PortalBridge.answerInOrder('requestRewardAd',
      function() { return window.PortalSDK.requestRewardAd(placementId ? { placementId: placementId } : {}); },
      function(response) { dynCall_vi(cb, response === true); });
  },
  
  
  
  //----------------------------------------
  //-- SDK Information
  //----------------------------------------
  
  getVersion: function() {
    var str = window.PortalSDK.getVersion();

    var bufferSize = lengthBytesUTF8(str) + 1;
    var buffer = _malloc(bufferSize);
    stringToUTF8(str, buffer, bufferSize);
    return buffer;
  },
   
  //----------------------------------------
  //-- Per-App Information
  //----------------------------------------
  
  getConfig: function(cb) {
    PortalBridge.answerInOrder('getConfig', function() { return window.PortalSDK.getConfig(); },
      function(response, ok) { dynCall_vi(cb, PortalBridge.string(ok ? JSON.stringify(response) : null)); });
  },
    
   
  //----------------------------------------
  //-- User
  //----------------------------------------
  
  getProfile: function(cb) {
    PortalBridge.answerInOrder('getProfile', function() { return window.PortalSDK.getProfile(); },
      function(response, ok) { dynCall_vi(cb, PortalBridge.string(ok ? JSON.stringify(response) : null)); });
  },
    
  getBalance: function(cb) {
    PortalBridge.answerInOrder('getBalance', function() { return window.PortalSDK.getBalance(); },
      function(response, ok) { dynCall_vi(cb, PortalBridge.string(ok ? String(response.balance_gems) : null)); });
  },

  getBalanceGems: function(cb) {
    PortalBridge.answerInOrder('getBalanceGems', function() { return window.PortalSDK.getBalance(); },
      function(response, ok) { dynCall_vi(cb, PortalBridge.string(ok ? String(response.balance_gems) : null)); });
  },

  getBalanceCoins: function(cb) {
    PortalBridge.answerInOrder('getBalanceCoins', function() { return window.PortalSDK.getBalance(); },
      function(response, ok) { dynCall_vi(cb, PortalBridge.string(ok ? String(response.balance_coins) : null)); });
  },

  getLocale: function() {  
    var str = window.PortalSDK.getLocale();
    var bufferSize = lengthBytesUTF8(str) + 1;
    var buffer = _malloc(bufferSize);
    stringToUTF8(str, buffer, bufferSize);
    return buffer
  },

  //----------------------------------------
  //-- Share
  //----------------------------------------
    
  showSharing: function(url, text) {
      window.PortalSDK.showSharing(UTF8ToString(url), UTF8ToString(text))
  },
 
  getStartParam: function() {  
    var str = window.PortalEmuSDK.getStartParam();
    var bufferSize = lengthBytesUTF8(str) + 1;
    var buffer = _malloc(bufferSize);
    stringToUTF8(str, buffer, bufferSize);
    return buffer
  },
  
  //----------------------------------------
  //-- Promo Codes
  //----------------------------------------

  getPromoCode: function(cb) {
    window.PortalSDK.getPromoCode().then(response => {
        var str = response || "";

        var bufferSize = lengthBytesUTF8(str) + 1;
        var buffer = _malloc(bufferSize);
        stringToUTF8(str, buffer, bufferSize);

        dynCall_vi(cb, buffer);
    }).catch(response => {
        var str = "";

        var bufferSize = lengthBytesUTF8(str) + 1;
        var buffer = _malloc(bufferSize);
        stringToUTF8(str, buffer, bufferSize);

        dynCall_vi(cb, buffer);
    });
  },

  //----------------------------------------
  //-- IAP
  //----------------------------------------
  
  openPurchaseConfirmModal: function(itemId, useRect, x, y, width, height, cb) {
    var rect = useRect ? { x: x, y: y, width: width, height: height } : null;
    PortalBridge.answerInOrder('openPurchaseConfirmModal', function() {
      return window.PortalSDK.getShopItems().then(function(items) {
        var item = items.find(function(candidate) { return candidate.id === itemId; });
        if (!item) return 'item not found';
        return window.PortalSDK.openPurchaseConfirmModal(item, rect).then(function(response) {
          try {
            return JSON.stringify(response);
          } catch (ex) {
            return '{ "status": "error" }';
          }
        });
      });
    }, function(response, ok) {
      dynCall_vi(cb, PortalBridge.string(ok ? response : '{ "status": "error" }'));
    });
  },

  getShopItems: function(cb) {
    PortalBridge.answerInOrder('getShopItems', function() { return window.PortalSDK.getShopItems(); },
      function(response, ok) {
        dynCall_vi(cb, PortalBridge.string(ok ? '{ "items": ' + JSON.stringify(response) + '}' : null));
      });
  },

  getPurchasedShopItems: function(cb) {
    PortalBridge.answerInOrder('getPurchasedShopItems',
      function() { return window.PortalSDK.getPurchasedShopItems(); },
      function(response, ok) { dynCall_vi(cb, PortalBridge.string(ok ? JSON.stringify(response) : null)); });
  },

  //----------------------------------------
  //-- Cloud Saves
  //----------------------------------------
  
  setValueSync: function(key, value) {
    window.PortalEmuSDK.setValueSync(UTF8ToString(key), UTF8ToString(value))
  },
  
  getValueSync: function(key) {
      var str = window.PortalEmuSDK.getValueSync(UTF8ToString(key))
      
      if(!str) {
        str = "";
      }
      
      var bufferSize = lengthBytesUTF8(str) + 1;
      var buffer = _malloc(bufferSize);
      stringToUTF8(str, buffer, bufferSize);
      
      return buffer;
  },
  
  removeValue: function(key) {
    window.PortalEmuSDK.removeValueSync(UTF8ToString(key));
  },
    
  setValue: function(key, value) {
    window.PortalSDK.setValue(UTF8ToString(key), UTF8ToString(value))
  },

  getValue: function(key, cb) {
    var name = UTF8ToString(key);
    PortalBridge.answerInOrder('getValue', function() { return window.PortalSDK.getValue(name); },
      function(response, ok) { dynCall_vi(cb, PortalBridge.string(ok && response ? response : '')); });
  },

  //----------------------------------------
  //-- Ad Callbacks
  //----------------------------------------

  setOnAdStart: function(cb) {
    window.PortalSDK.onAdStart = function() {  
        dynCall_vi(cb, true);
    };
    console.log('[PortalSDK] set onAdStart = ' + window.PortalSDK.onAdStart);
  },
  setOnAdEnd: function(cb) {
    window.PortalSDK.onAdEnd = function(success) {  
      dynCall_vi(cb, success);
    };
    console.log('[PortalSDK] set onAdEnd = ' + window.PortalSDK.onAdEnd);
  },
  clearOnAdStart: function() {
    window.PortalSDK.onAdStart = null;
    console.log('[PortalSDK] clear onAdStart');
  },
  clearOnAdEnd: function() {
    window.PortalSDK.onAdEnd = null;
    console.log('[PortalSDK] clear onAdEnd');
  },
 
}

autoAddDeps(LIB, '$PortalBridge');
mergeInto(LibraryManager.library, LIB);