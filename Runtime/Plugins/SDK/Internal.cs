using System;
using System.Collections.Generic;
using System.Diagnostics.CodeAnalysis;
using System.Threading.Tasks;
using AOT;
#if UNITY_WEBGL && !UNITY_EDITOR
using System.Runtime.InteropServices;
#endif

namespace Orbit
{
    public static partial class PortalSDK
    {
        [SuppressMessage("ReSharper", "InconsistentNaming")]
        private static class Internal
        {
            /// <summary>
            /// The calls of one method still waiting for the page's answer, oldest first. The bridge
            /// (portalsdk.jslib) answers every call, in call order, a failed one too, so a call never
            /// takes another's answer and none waits forever when two overlap.
            /// </summary>
            private sealed class Pending<T>
            {
                private readonly Queue<TaskCompletionSource<T>> waiting = new Queue<TaskCompletionSource<T>>();

                public Task<T> Add()
                {
                    var call = new TaskCompletionSource<T>();
                    waiting.Enqueue(call);
                    return call.Task;
                }

                public void Answer(T value)
                {
                    if (waiting.Count > 0) waiting.Dequeue().TrySetResult(value);
                }
            }

            
            #region Startup Events
        
                        
            #region API Method: requestAd
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void gameReady();
#else
            public static void gameReady() {}
#endif
            #endregion

            #endregion
            
            #region Advertisement
            
            #region API Method: isAdEnabled
            
            private static readonly Pending<bool> isAdEnabledCalls = new Pending<bool>();
            [MonoPInvokeCallback(typeof(Action<int>))] private static void isAdEnabledCallback(bool val) => isAdEnabledCalls.Answer(val);

#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void isAdEnabled(Action<bool> callback);
#else
            private static void isAdEnabled(Action<bool> cb) => cb(true);
#endif

            public static Task<bool> isAdEnabledAsync()
            {
                var answer = isAdEnabledCalls.Add();
                isAdEnabled(isAdEnabledCallback);
                return answer;
            }
            #endregion
            
            #region API Method: isAdRunning
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern bool isAdRunning();
#else
            public static bool isAdRunning() => false;
#endif
            #endregion
            
            #region API Method: reloadAd
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void reloadAd();
#else
            public static void reloadAd() {}
#endif
            #endregion
            
            #region API Method: requestAd

            private static readonly Pending<bool> requestAdCalls = new Pending<bool>();
            [MonoPInvokeCallback(typeof(Action<int>))] private static void requestAdCallback(bool val) => requestAdCalls.Answer(val);

#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void requestAd(string placement, Action<bool> callback);
#else
            private static void requestAd(string placement, Action<bool> cb) => cb(true);
#endif
            public static Task<bool> requestAdAsync(string placement)
            {
                var answer = requestAdCalls.Add();
                requestAd(placement, requestAdCallback);
                return answer;
            }

            #endregion

            #region API Method: requestRewardAd

            private static readonly Pending<bool> requestRewardAdCalls = new Pending<bool>();
            [MonoPInvokeCallback(typeof(Action<int>))] private static void requestRewardAdCallback(bool val) => requestRewardAdCalls.Answer(val);

#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void requestRewardAd(string placement, Action<bool> callback);
#else
            private static void requestRewardAd(string placement, Action<bool> cb) => cb(true);
#endif
            public static Task<bool> requestRewardAdAsync(string placement)
            {
                var answer = requestRewardAdCalls.Add();
                requestRewardAd(placement, requestRewardAdCallback);
                return answer;
            }

            #endregion
            
            #endregion
            
            #region SDK Information
            
            #region API Method: getVersion
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern string getVersion();
#else
            public static string getVersion() => null;
#endif
            #endregion

            #endregion
            
            #region Per-App Information
            
            #region API Method: getConfig
            
            private static readonly Pending<string> getConfigCalls = new Pending<string>();
            [MonoPInvokeCallback(typeof(Action<int>))] private static void getConfigCallback(string val) => getConfigCalls.Answer(val);

#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void getConfig(Action<string> callback);
#else
            private static void getConfig(Action<string> cb) => cb(null);
#endif

            public static Task<string> getConfigAsync()
            {
                var answer = getConfigCalls.Add();
                getConfig(getConfigCallback);
                return answer;
            }
            #endregion
            
            #endregion
            
            #region User
            
            #region API Method: getProfile
            
            private static readonly Pending<string> getProfileCalls = new Pending<string>();
            [MonoPInvokeCallback(typeof(Action<int>))] private static void getProfileCallback(string val) => getProfileCalls.Answer(val);

#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void getProfile(Action<string> callback);
#else
            private static void getProfile(Action<string> cb) => cb(null);
#endif

            public static Task<string> getProfileAsync()
            {
                var answer = getProfileCalls.Add();
                getProfile(getProfileCallback);
                return answer;
            }
            #endregion
            
            #region API Method: getBalanceGems
            
            private static readonly Pending<string> getBalanceGemsCalls = new Pending<string>();
            [MonoPInvokeCallback(typeof(Action<string>))] private static void getBalanceGemsCallback(string val) => getBalanceGemsCalls.Answer(val);

#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void getBalanceGems(Action<string> callback);
#else
            private static void getBalanceGems(Action<string> cb) => cb(null);
#endif

            public static Task<string> getBalanceGemsAsync()
            {
                var answer = getBalanceGemsCalls.Add();
                getBalanceGems(getBalanceGemsCallback);
                return answer;
            }
            #endregion
            
            #region API Method: getBalanceCoins
            
            private static readonly Pending<string> getBalanceCoinsCalls = new Pending<string>();
            [MonoPInvokeCallback(typeof(Action<string>))] private static void getBalanceCoinsCallback(string val) => getBalanceCoinsCalls.Answer(val);

#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void getBalanceCoins(Action<string> callback);
#else
            private static void getBalanceCoins(Action<string> cb) => cb(null);
#endif

            public static Task<string> getBalanceCoinsAsync()
            {
                var answer = getBalanceCoinsCalls.Add();
                getBalanceCoins(getBalanceCoinsCallback);
                return answer;
            }
            #endregion
            
            #region API Method: getLocale
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern string getLocale();
#else
            public static string getLocale() => null;
#endif
            #endregion
            
            #endregion
            
            #region Share
            
            #region API Method: getStartParam
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern string getStartParam();
#else
            public static string getStartParam() => null;
#endif
            #endregion
            
            #region API Method: showSharing
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern string showSharing(string url, string text);
#else
            public static string showSharing(string url, string text) => null;
#endif
            #endregion
            
            
            #endregion

            #region Promo Codes

            #region API Method: getPromoCode

            private static TaskCompletionSource<string> getPromoCodeCS;
            [MonoPInvokeCallback(typeof(Action<string>))] private static void getPromoCodeCallback(string val) => getPromoCodeCS.TrySetResult(val);

#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void getPromoCode(Action<string> callback);
#else
            private static void getPromoCode(Action<string> cb) => cb(null);
#endif

            public static Task<string> getPromoCodeAsync()
            {
                // The promo code does not change during a session, so all callers share one request
                if (getPromoCodeCS != null) return getPromoCodeCS.Task;

                getPromoCodeCS = new TaskCompletionSource<string>();
                getPromoCode(getPromoCodeCallback);
                return getPromoCodeCS.Task;
            }
            #endregion

            #endregion
            
            #region IAP
            
            #region API Method: getPurchasedShopItems
            
            private static readonly Pending<string> getPurchasedShopItemsCalls = new Pending<string>();
            [MonoPInvokeCallback(typeof(Action<int>))] private static void getPurchasedShopItemsCallback(string val) => getPurchasedShopItemsCalls.Answer(val);

#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void getPurchasedShopItems(Action<string> callback);
#else
            private static void getPurchasedShopItems(Action<string> cb) => cb(null);
#endif

            public static Task<string> getPurchasedShopItemsAsync()
            {
                var answer = getPurchasedShopItemsCalls.Add();
                getPurchasedShopItems(getPurchasedShopItemsCallback);
                return answer;
            }
            #endregion
            
            #region API Method: getShopItems
            
            private static readonly Pending<string> getShopItemsCalls = new Pending<string>();
            [MonoPInvokeCallback(typeof(Action<int>))] private static void getShopItemsCallback(string val) => getShopItemsCalls.Answer(val);

#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void getShopItems(Action<string> callback);
#else
            private static void getShopItems(Action<string> cb) => cb(null);
#endif

            public static Task<string> getShopItemsAsync()
            {
                var answer = getShopItemsCalls.Add();
                getShopItems(getShopItemsCallback);
                return answer;
            }
            
            #endregion
            
            #region API Method: openPurchaseConfirmModal
            
            private static readonly Pending<string> openPurchaseConfirmModalCalls = new Pending<string>();
            [MonoPInvokeCallback(typeof(Action<int>))] private static void openPurchaseConfirmModalCallback(string val) => openPurchaseConfirmModalCalls.Answer(val);

#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void openPurchaseConfirmModal(int itemId,  bool useRect, int x, int y, int width, int height, Action<string> callback);
#else
            private static void openPurchaseConfirmModal(int itemId,  bool useRect, int x, int y, int width, int height, Action<string> cb) => cb(null);
#endif

            public static Task<string> openPurchaseConfirmModalAsync(int itemId, bool useRect, int x, int y, int width, int height)
            {
                var answer = openPurchaseConfirmModalCalls.Add();
                openPurchaseConfirmModal(itemId, useRect, x, y, width, height, openPurchaseConfirmModalCallback);
                return answer;
            }
            #endregion

            
            #endregion
            
            #region Cloud Saves

            #region API Method: setValueSync
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void setValueSync(string key, string value);
#else
            public static void setValueSync(string key, string value) { }
#endif
            #endregion
            
            #region API Method: getValueSync
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern string getValueSync(string key);
#else
            public static string getValueSync(string key) { return null; }
#endif
            #endregion
            
            #region API Method: removeValue
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void removeValue(string key);
#else
            public static void removeValue(string key) {}
#endif
            #endregion
            
            #region API Method: setValue
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void setValue(string key, string value);
#else
            public static void setValue(string key, string value) {}
#endif
            #endregion
            
            #region API Method: getValue
            
            private static readonly Pending<string> getValueCalls = new Pending<string>();
            [MonoPInvokeCallback(typeof(Action<string>))] private static void getValueCallback(string val) => getValueCalls.Answer(val);

#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void getValue(string key, Action<string> callback);
#else
            private static void getValue(string key, Action<string> cb) => cb(null);
#endif

            public static Task<string> getValueAsync(string key)
            {
                var answer = getValueCalls.Add();
                getValue(key, getValueCallback);
                return answer;
            }
            #endregion
            
            #endregion
            
            #region Ad Callbacks
            
            #region API Method: setOnAdStart
            
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void setOnAdStart(Action<bool> callback);
#else
            public static void setOnAdStart(Action<bool> cb) => cb(true);
#endif
            #endregion
            
            #region API Method: setOnAdEnd
            
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void setOnAdEnd(Action<bool> callback);
#else
            public static void setOnAdEnd(Action<bool> cb) => cb(true);
#endif
            #endregion
            
            #region API Method: clearOnAdStart
            
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void clearOnAdStart();
#else
            public static void clearOnAdStart() {}
#endif
            #endregion
            
            #region API Method: clearOnAdEnd
            
#if UNITY_WEBGL && !UNITY_EDITOR
            [DllImport("__Internal")] public static extern void clearOnAdEnd();
#else
            public static void clearOnAdEnd() {}
#endif
            #endregion
            
            #endregion
            
        }
    }
}