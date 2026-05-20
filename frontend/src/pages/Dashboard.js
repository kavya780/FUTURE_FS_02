import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Container,
  Table,
  Button,
  Form,
  Modal,
  Row,
  Col,
  Badge
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [leads, setLeads] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showView, setShowView] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    source: "",
    status: "New",
    notes: ""
  });

  /* ================= AUTH CHECK + FETCH ================= */
  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    fetchLeads();
  }, [token, navigate]);

  const fetchLeads = async () => {
    const res = await axios.get("http://localhost:5000/api/leads", {
      headers: { authorization: token }
    });
    setLeads(res.data);
  };

  /* ================= ADD LEAD ================= */
  const saveLead = async () => {
    await axios.post("http://localhost:5000/api/leads", formData, {
      headers: { authorization: token }
    });
    setShowAdd(false);
    resetForm();
    fetchLeads();
  };

  /* ================= UPDATE LEAD ================= */
  const updateLead = async () => {
    await axios.put(
      `http://localhost:5000/api/leads/${selectedLead._id}`,
      formData,
      { headers: { authorization: token } }
    );
    setShowEdit(false);
    resetForm();
    fetchLeads();
  };

  /* ================= DELETE ================= */
  const deleteLead = async (id) => {
    if (window.confirm("Delete this lead?")) {
      await axios.delete(`http://localhost:5000/api/leads/${id}`, {
        headers: { authorization: token }
      });
      fetchLeads();
    }
  };

  /* ================= STATUS UPDATE ================= */
  const updateStatus = async (id, status) => {
    await axios.patch(
      `http://localhost:5000/api/leads/${id}/status`,
      { status },
      { headers: { authorization: token } }
    );
    fetchLeads();
  };

  /* ================= HELPERS ================= */
  const resetForm = () => {
    setFormData({
      name: "",
      phone: "",
      email: "",
      source: "",
      status: "New",
      notes: ""
    });
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  /* ================= UI ================= */
  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="text-primary">Mini CRM Dashboard</h2>
        <Button variant="danger" onClick={logout}>
          Logout
        </Button>
      </div>

      <Button className="mb-3" onClick={() => setShowAdd(true)}>
        + Add Lead
      </Button>

      <Table bordered hover responsive>
        <thead className="table-primary">
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Source</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {leads.map((lead) => (
            <tr key={lead._id}>
              <td>{lead.name}</td>
              <td>{lead.email}</td>
              <td>{lead.phone}</td>
              <td>{lead.source}</td>
              <td>
                <Badge bg={lead.status === "Customer" ? "success" : "secondary"}>
                  {lead.status}
                </Badge>
              </td>
              <td>
                <Button
                  size="sm"
                  variant="success"
                  className="me-1"
                  onClick={() => {
                    setSelectedLead(lead);
                    setShowView(true);
                  }}
                >
                  View
                </Button>

                <Button
                  size="sm"
                  variant="warning"
                  className="me-1"
                  onClick={() => {
                    setSelectedLead(lead);
                    setFormData(lead);
                    setShowEdit(true);
                  }}
                >
                  Edit
                </Button>

                <Button
                  size="sm"
                  variant="info"
                  className="me-1"
                  onClick={() => updateStatus(lead._id, "Customer")}
                >
                  Update
                </Button>

                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => deleteLead(lead._id)}
                >
                  Delete
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* ADD / EDIT MODAL */}
      <Modal show={showAdd || showEdit} onHide={() => { setShowAdd(false); setShowEdit(false); }}>
        <Modal.Header closeButton>
          <Modal.Title>{showEdit ? "Edit Lead" : "Add Lead"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {["name", "email", "phone", "source", "notes"].map((field) => (
            <Form.Control
              key={field}
              className="mb-2"
              placeholder={field.toUpperCase()}
              value={formData[field] || ""}
              onChange={(e) =>
                setFormData({ ...formData, [field]: e.target.value })
              }
            />
          ))}
        </Modal.Body>

        <Modal.Footer>
          <Button onClick={showEdit ? updateLead : saveLead}>
            {showEdit ? "Update" : "Save"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* VIEW MODAL */}
      <Modal show={showView} onHide={() => setShowView(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Lead Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedLead && (
            <>
              <p><strong>Name:</strong> {selectedLead.name}</p>
              <p><strong>Email:</strong> {selectedLead.email}</p>
              <p><strong>Phone:</strong> {selectedLead.phone}</p>
              <p><strong>Source:</strong> {selectedLead.source}</p>
              <p><strong>Status:</strong> {selectedLead.status}</p>
              <p><strong>Notes:</strong> {selectedLead.notes}</p>
            </>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Dashboard;