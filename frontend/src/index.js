import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import 'bootstrap/dist/css/bootstrap.min.css';

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
fetch("http://localhost:5000/api/leads", {
  method: "POST",
  headers: {
      "Content-Type": "application/json"
  },
  body: JSON.stringify({
      name: "John Doe",
      phone: "9876543210",
      email: "john@gmail.com",
      source: "Website",
      status: "New",
      notes: "Interested in services"
  })
});