import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FaAngleRight } from "react-icons/fa6";
import { Row, Col } from "react-bootstrap";
import "../../assets/css/offer-css/offer.css";
import { Container, Form } from "react-bootstrap";
import ApiService from "../../services/serviceApiOffer";


import ApiUser from "~/services/usersApi";
import {
  departmentOffer,
  constractType,
  offerLevel,
  offerPosition,
} from "~/data/Constants";
import { toast } from "react-toastify";

const EditOffer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [offerDetail, setOfferDetail] = useState({});
  const [interview, setInterviewDTO] = useState([]);
  const [interviewNotes, setInterviewNotes] = useState("");
  const [users, setUsers] = useState([]);
  const [dateError, setDateError] = useState("");
  const [errors, setErrors] = useState("");
  const [formData, setFormData] = useState({
    id: "",
    candidateId: "",
    contractType: "",
    position: "",
    offerLevel: "",
    approvedBy: "",
    department: "",
    interviewSchedule: "",
    recruiterOwnerId: "",
    contractFrom: "",
    contractTo: "",
    dueDate: "",
    basicSalary: "",
    note: "",
    email: "null",
    offerStatus: "",
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [offerResponse, interviewResponse, usersResponse] = await Promise.all([
          ApiService.ApiDetailOffer(id),
          ApiService.ApiInterview(),
          ApiUser.getUsers()
        ]);

        setOfferDetail(offerResponse);
        setInterviewDTO(interviewResponse.data);
        setUsers(usersResponse.data);

        updateFormData(offerResponse);
      } catch (error) {
        console.error("Error loading offer details:", error);
      }
    };

    loadData();
  }, [id]);

  const updateFormData = (offerData) => {
    const formatDate = (dateArray) => {
      if (Array.isArray(dateArray) && dateArray.length === 3) {
        return `${dateArray[0]}-${String(dateArray[1]).padStart(2, '0')}-${String(dateArray[2]).padStart(2, '0')}`;
      }
      return '';
    };

    setFormData({
      id: offerData.id || "",
      candidateId: offerData.candidate ? offerData.candidate.id : "",
      contractType: offerData.contractType || "",
      position: offerData.position || "",
      offerLevel: offerData.offerLevel || "",
      approvedBy: offerData.approvedBy ? offerData.approvedBy.id : "",
      department: offerData.department || "",
      interviewSchedule: offerData.interviewSchedule ? offerData.interviewSchedule.id : "",
      recruiterOwnerId: offerData.recruiterOwner ? offerData.recruiterOwner.id : "",
      contractFrom: formatDate(offerData.contractFrom),
      contractTo: formatDate(offerData.contractTo),
      dueDate: formatDate(offerData.dueDate),
      basicSalary: offerData.basicSalary || "",
      note: offerData.note || "",
      email: offerData.email || "null",
      offerStatus: offerData.offerStatus || "",
    });

    if (offerData.interviewSchedule && offerData.interviewSchedule.note) {
      setInterviewNotes(offerData.interviewSchedule.note);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));

    if (name === "candidateId") {
      const selectedInterview = interview.find(
        (inter) => inter.candidate.id === parseInt(value) && inter.interviewResult === "PASS"
      );
      if (selectedInterview) {
        setFormData(prevState => ({
          ...prevState,
          interviewSchedule: selectedInterview.id
        }));
        setInterviewNotes(selectedInterview.note || "");
      } else {
        setFormData(prevState => ({
          ...prevState,
          interviewSchedule: ""
        }));
        setInterviewNotes("");
      }
    }

    if (name === "interviewSchedule") {
      const selectedInterview = interview.find(
        (inter) => inter.id === parseInt(value)
      );
      if (selectedInterview) {
        setInterviewNotes(selectedInterview.note || "");
      } else {
        setInterviewNotes("");
      }
    }

    if (name === "contractFrom" || name === "contractTo") {
      const from = name === "contractFrom" ? value : formData.contractFrom;
      const to = name === "contractTo" ? value : formData.contractTo;

      if (from && to) {
        if (new Date(from) > new Date(to)) {
          setDateError("Start date cannot be after end date");
        } else {
          setDateError("");
        }
      }

      const today = new Date().toISOString().split("T")[0];
      if (from < today) {
        setDateError("Start date cannot be in the past");
      }
    }

   if (name === "note" && value.length > 500) {
      setErrors((prev) => ({
        ...prev,
        note: "Note cannot exceed 500 characters",
      }));
    } else {
      setFormData((prevState) => ({
        ...prevState,
        [name]: value,
      }));
    }
    ////////////////
    if (name === "basicSalary") {
    const numericValue = value.replace(/[^0-9]/g, "");
    if (isNaN(parseInt(numericValue, 10))) {
      setErrors((prev) => ({
        ...prev,
        basicSalary: "Vui lòng nhập một số hợp lệ",
      }));
    } else {
      setFormData(prevState => ({
        ...prevState,
        basicSalary: numericValue
      }));
      setErrors((prev) => ({ ...prev, basicSalary: "" }));
    }
  } else {
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (dateError) {
      alert("Please correct the date errors before submitting.");
      return;
    }
    try {
      const dataToSubmit = {
        ...formData,
        offerStatus: formData.offerStatus || offerDetail.offerStatus,
      };
      const responseEdit = await ApiService.ApiEditOffer(dataToSubmit);
      console.log("Change has been successfully updated", responseEdit.data);
      toast("Change has been successfully updated");
      navigate("/offer");
    } catch (error) {
      console.error("Error editing offer:", error);
      toast("Failed to update change");
    }
  };
  console.log(formData, "formdta");
  return (
    <Container className="mb-3">
      <div className="breadcrumb__group">
        <span className="breadcrumb-link" onClick={() => navigate("/offer")}>
          Offer List
        </span>
        <FaAngleRight />
        <span className="breadcrumb-link__active">Edit Offer</span>
      </div>
      <div className="content-offer-form">
        <Row>
          <Form onSubmit={handleEdit}>
            <Row>
              <Col xs={6}>
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Candidate <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Select
                      name="candidateId"
                      value={formData.candidateId}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Candidate Name</option>
                      {Array.isArray(interview) &&
                        interview
                          .filter((inter) => inter.interviewResult === "PASS")
                          .map((interviewCa) => (
                            <option
                              key={interviewCa.candidate.id}
                              value={interviewCa.candidate.id}
                            >
                              {interviewCa.candidate.fullName}
                            </option>
                          ))}
                    </Form.Select>
                  </Col>
                </Form.Group>
              </Col>
              <Col xs={6} className="mb-3">
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Contract Type <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Select
                      name="contractType"
                      value={formData.contractType}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select a type of contract</option>
                      {Object.entries(constractType).map(([value, name]) => (
                        <option key={value} value={value}>
                          {name}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col xs={6}>
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Position <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Select
                      name="position"
                      value={formData.position}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select a Position</option>
                      {Object.entries(offerPosition).map(([value, name]) => (
                        <option key={value} value={value}>
                          {name}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>
                </Form.Group>
              </Col>
              <Col xs={6} className="mb-3">
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Level <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Select
                      name="offerLevel"
                      value={formData.offerLevel}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select a level</option>
                      {Object.entries(offerLevel).map(([value, name]) => (
                        <option key={value} value={value}>
                          {name}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col xs={6}>
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Approver <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Select
                      name="approvedBy"
                      value={formData.approvedBy}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select an approver</option>
                      {Array.isArray(users) &&
                        users
                          .filter((user) => user.userRole === "ROLE_MANAGER")
                          .map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.fullName}
                            </option>
                          ))}
                    </Form.Select>
                  </Col>
                </Form.Group>
              </Col>
              <Col xs={6} className="mb-3">
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Department<span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Select
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select a department</option>
                      {Object.entries(departmentOffer).map(([value, name]) => (
                        <option key={value} value={value}>
                          {name}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col xs={6}>
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Interview info <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Select
                      name="interviewSchedule"
                      value={formData.interviewSchedule}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select an interview schedule</option>
                      {Array.isArray(interview) &&
                        interview
                          .filter(
                            (inter) =>
                              inter.candidate.id ===
                              parseInt(formData.candidateId)
                          )
                          .map((inter) => (
                            <option key={inter.id} value={inter.id}>
                              {inter.title || `Interview ${inter.id}`} -{" "}
                              {inter.interviewerSet
                                ? inter.interviewerSet
                                    .map((interviewer) => interviewer.name)
                                    .join(", ")
                                : "No interviewers"}
                            </option>
                          ))}
                    </Form.Select>
                  </Col>
                </Form.Group>
              </Col>
              <Col xs={6} className="mb-3">
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Recruiter Owner <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Select
                      name="recruiterOwnerId"
                      value={formData.recruiterOwnerId}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Recruiter Owner</option>
                      {Array.isArray(users) &&
                        users
                          .filter((user) => user.userRole === "ROLE_RECRUITER")
                          .map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.fullName}-{user.username}
                            </option>
                          ))}
                    </Form.Select>
                    <Link
                      className="text-assigned"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          recruiterOwnerId: "currentUser",
                        }))
                      }
                    >
                      Assigned to me
                    </Link>
                  </Col>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col xs={6}>
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Contract Period
                  </Form.Label>
                  <Col sm={9}>
                    <Row>
                      From
                      <Col>
                        <Form.Control
                          size="sm"
                          className="w-100"
                          type="date"
                          name="contractFrom"
                          value={formData.contractFrom}
                          onChange={handleInputChange}
                          min={new Date().toISOString().split("T")[0]}
                        />
                      </Col>
                      To
                      <Col>
                        <Form.Control
                          size="sm"
                          className="w-100"
                          type="date"
                          name="contractTo"
                          value={formData.contractTo}
                          onChange={handleInputChange}
                          min={
                            formData.contractFrom ||
                            new Date().toISOString().split("T")[0]
                          }
                        />
                      </Col>
                    </Row>
                    {dateError && (
                      <div className="text-danger">{dateError}</div>
                    )}
                  </Col>
                </Form.Group>
              </Col>
              <Col xs={6} className="mb-3">
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Due Date <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Control
                      type="date"
                      name="dueDate"
                      value={formData.dueDate}
                      onChange={handleInputChange}
                      required
                    />
                  </Col>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col xs={6}>
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Interview Notes
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Control
                      as="textarea"
                      readOnly
                      value={interviewNotes}
                    />
                  </Col>
                </Form.Group>
              </Col>
              <Col xs={6} className="mb-3">
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Basic Salary <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Control
                      type="text"
                      placeholder="Enter basic salary"
                      name="basicSalary"
                      value={formData.basicSalary}
                      onChange={handleInputChange}
                      required
                    />
                     {errors && (
                      <div className="text-danger">  {errors.basicSalary}</div>
                    )}
                  </Col>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col xs={6}>
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Status
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Label>{offerDetail.offerStatus}</Form.Label>
                  </Col>
                  <Form.Control.Feedback>Looks good!</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col xs={{ span: 6, offset: 6 }} className="mb-3">
                <Form.Group as={Row}>
                  <Form.Label column sm={3}>
                    Note
                  </Form.Label>
                  <Col sm={9}>
                    <Form.Control
                      as="textarea"
                      placeholder="Type a note"
                      style={{ minHeight: "100px" }}
                      name="note"
                      value={formData.note}
                      onChange={handleInputChange}
                      maxLength={500}
                    />
                    <Form.Text
                      className={errors.note ? "text-danger" : "text-muted"}
                    >
                      {errors.note || `${formData.note.length}/500 characters`}
                    </Form.Text>
                  </Col>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <div className="button-offer btn-bottom">
                <button type="submit" className="button-submit">
                  Submit
                </button>
                <button
                  type="button"
                  className="button-submit"
                  onClick={() => navigate("/offer")}
                >
                  Cancel
                </button>
              </div>
            </Row>
          </Form>
        </Row>
      </div>
    </Container>
  );
};

export default EditOffer;
