/* Intentional Wilderness — optional Firebase email/password sign-in.
   Loads Firebase only when assets/firebase-config.js holds a config.
   Stores one document per man: users/{uid} = { displayName, checks, updatedAt }. */
(function () {
  "use strict";

  var cfg = window.IW_FIREBASE;
  var VERSION = "10.12.2";
  var BASE = "https://www.gstatic.com/firebasejs/" + VERSION + "/";

  var listeners = [];
  var auth = null, db = null, pushTimer = null;

  var IW = window.IWAuth = {
    enabled: !!(cfg && cfg.apiKey),
    ready: false,
    user: null,
    displayName: "",
    remoteChecks: null,
    error: "",
    onChange: function (fn) { listeners.push(fn); if (IW.ready) fn(); }
  };

  function emit() { listeners.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } }); }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function userDoc() { return db.collection("users").doc(IW.user.uid); }

  function friendly(err) {
    var code = (err && err.code) || "";
    var map = {
      "auth/invalid-email": "That email address doesn't look right.",
      "auth/missing-password": "Enter your password.",
      "auth/invalid-credential": "That email and password don't match. Check them, or reset your password.",
      "auth/wrong-password": "That email and password don't match. Check them, or reset your password.",
      "auth/user-not-found": "There's no account for that email yet. Create one below.",
      "auth/email-already-in-use": "There's already an account for that email. Sign in instead.",
      "auth/weak-password": "Choose a password with at least 6 characters.",
      "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
      "auth/network-request-failed": "Couldn't reach the sign-in service. Check your connection and try again."
    };
    return map[code] || "Something went wrong. Please try again.";
  }

  IW.friendly = friendly;

  IW.signIn = function (email, password) {
    return auth.signInWithEmailAndPassword(email.trim(), password);
  };

  IW.signUp = function (name, email, password) {
    return auth.createUserWithEmailAndPassword(email.trim(), password).then(function (cred) {
      var n = (name || "").trim();
      return cred.user.updateProfile({ displayName: n }).then(function () {
        IW.displayName = n;
        return db.collection("users").doc(cred.user.uid).set({
          displayName: n,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      });
    }).then(emit);
  };

  IW.resetPassword = function (email) {
    return auth.sendPasswordResetEmail(email.trim());
  };

  IW.signOut = function () {
    return auth.signOut();
  };

  IW.saveName = function (name) {
    var n = (name || "").trim();
    return IW.user.updateProfile({ displayName: n }).then(function () {
      IW.displayName = n;
      return userDoc().set({ displayName: n, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
    }).then(emit);
  };

  // Called by the checklist whenever a tick changes. Debounced so quick taps send one write.
  IW.pushChecks = function (checks) {
    if (!IW.user || !db) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      userDoc().set({ checks: checks, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true })
        .catch(function (e) { console.error("Checklist sync failed", e); });
    }, 600);
  };

  if (!IW.enabled) { IW.ready = true; emit(); return; }

  loadScript(BASE + "firebase-app-compat.js")
    .then(function () { return Promise.all([loadScript(BASE + "firebase-auth-compat.js"), loadScript(BASE + "firebase-firestore-compat.js")]); })
    .then(function () {
      firebase.initializeApp(cfg);
      auth = firebase.auth();
      db = firebase.firestore();
      auth.onAuthStateChanged(function (u) {
        IW.user = u;
        IW.remoteChecks = null;
        if (!u) { IW.displayName = ""; IW.ready = true; emit(); return; }
        IW.displayName = u.displayName || "";
        userDoc().get().then(function (snap) {
          var d = snap.exists ? snap.data() : {};
          if (d.displayName) IW.displayName = d.displayName;
          IW.remoteChecks = d.checks || {};
        }).catch(function (e) {
          console.error(e);
          IW.error = "Signed in, but your saved checklist couldn't be loaded.";
        }).then(function () { IW.ready = true; emit(); });
      });
    })
    .catch(function () {
      IW.enabled = false;
      IW.error = "Couldn't reach the sign-in service.";
      IW.ready = true;
      emit();
    });
})();
