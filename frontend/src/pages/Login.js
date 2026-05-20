import React, { useState } from "react";
import axios from "axios";
import {
  Container,
  Card,
  Form,
  Button
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const Login = () => {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const login = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/login",
        formData
      );

      localStorage.setItem("token", res.data.token);
      navigate("/dashboard");

    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <Container
      fluid
      className="d-flex justify-content-center align-items-center"
      style={{
        height: "100vh",
        background: "linear-gradient(135deg, #667eea, #764ba2)"
      }}
    >
      <Card
        className="p-4 shadow-lg"
        style={{
          width: "400px",
          borderRadius: "15px",
          backgroundColor: "#ffffff"
        }}
      >
        <h2
          className="text-center mb-4"
          style={{ color: "#5a3d91", fontWeight: "600" }}
        >
          Mini CRM Login
        </h2>

        <Form>
          <Form.Group className="mb-3">
            <Form.Control
              type="email"
              name="email"
              placeholder="Enter Email"
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Control
              type="password"
              name="password"
              placeholder="Enter Password"
              onChange={handleChange}
            />
          </Form.Group>

          <Button
            className="w-100"
            style={{
              backgroundColor: "#764ba2",
              border: "none"
            }}
            onMouseOver={(e) =>
              e.target.style.backgroundColor = "#5a3d91"
            }
            onMouseOut={(e) =>
              e.target.style.backgroundColor = "#764ba2"
            }
            onClick={login}
          >
            Login
          </Button>
        </Form>
      </Card>
    </Container>
  );
};

export default Login;