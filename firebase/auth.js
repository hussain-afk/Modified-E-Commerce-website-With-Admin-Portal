import {
  app,
  auth,
  onAuthStateChanged,
  signOut,
  signInWithPopup,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  beastToast
} from "./main.js";

// Initialize Analytics (optional, app is already initialized)
// const analytics = getAnalytics(app); 


// login
const lemail = document.getElementById("lemail");
const lpassword = document.getElementById("lpassword");
const login = document.getElementById("login");

// signup
const semail = document.getElementById("semail");
const spassword = document.getElementById("spassword");
const signup = document.getElementById("signup");

// google signup
const googleSignup = document.getElementById("google-signup");


// ---------------- LOGIN ----------------
login.addEventListener("click", () => {

  if (!lemail.value || !lpassword.value) {
    beastToast("Email and Password Required", "error");
    return;
  }

  beastToast("Verifying Identity...", "info");

  signInWithEmailAndPassword(auth, lemail.value, lpassword.value)
    .then((userCredential) => {

      const user = userCredential.user;
      console.log("Logged in:", user);

      beastToast("Login Successful", "success");

      setTimeout(() => {
        window.location.replace("index.html")
      }, 1000);

    })
    .catch((error) => {

      console.error("Login Error:", error.message);
      beastToast(error.message, "error");

    });
});


// ---------------- SIGNUP ----------------
signup.addEventListener("click", () => {

  if (!semail.value || !spassword.value) {
    beastToast("Email and Password Required", "error");
    return;
  }

  if (spassword.value.length < 6) {
    beastToast("Password must be at least 6 characters", "error");
    return;
  }

  beastToast("Initializing Account...", "info");

  createUserWithEmailAndPassword(auth, semail.value, spassword.value)
    .then((userCredential) => {

      const user = userCredential.user;
      console.log("Signed up:", user);

      beastToast("Account Created Successfully", "success");

      setTimeout(() => {
        window.location.replace("index.html")
      }, 1000);

    })
    .catch((error) => {

      console.error("Signup Error:", error.message);
      beastToast(error.message, "error");

    });
});


// ---------------- GOOGLE LOGIN ----------------
googleSignup.addEventListener("click", () => {

  beastToast("Connecting to Google...", "info");

  signInWithPopup(auth, new GoogleAuthProvider())
    .then((result) => {

      const user = result.user;
      console.log("Google login successful:", user);

      beastToast("Google Login Successful", "success");

      setTimeout(() => {
        window.location.replace("index.html")
      }, 1000);

    })
    .catch((error) => {

      console.error("Google login error:", error.message);
      beastToast(error.message, "error");

    });
});