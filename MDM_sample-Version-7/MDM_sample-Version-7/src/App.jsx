import React, { useState } from "react";
import Shell from "./components/Dashboard.jsx";

 
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const [authed, setAuthed] = useState(false);
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");

  const handleLoginSuccess = (userObj) => {
    setUser(userObj);
    setAuthed(true);
  };

  const handleLogout = () => {
    setAuthed(false);
    setUser(null);
    setPage("dashboard");
  };

  // Uncomment if login page is reintroduced later
  // if (!authed) {
  //   return <Login onSuccess={handleLoginSuccess} />;
  // }

  return (
    <>
      <Shell page={page} setPage={setPage} user={user} onLogout={handleLogout} />

       
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </>
  );
}

export default App;
