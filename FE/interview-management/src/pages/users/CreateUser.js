import React from "react";
import { Col, Container, Row, Form } from "react-bootstrap";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import "../../assets/css/job-css/JobForm.css";
import {
  optionsDepartment,
  optionsGender,
  optionsUserRole,
  optionsUserStatus,
} from "~/data/Constants";
import { FaAngleRight } from "react-icons/fa";
import ApiUser from "~/services/usersApi";
import { toast } from "react-toastify";

const CreateUser = () => {
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      fullName: "",
      email: "",
      dob: "",
      address: "",
      phone: "",
      gender: "",
      role: "",
      department: "",
      status: "ACTIVE",
      note: "",
    },
    validationSchema: Yup.object({
      fullName: Yup.string()
        .matches(/^[A-Z][a-z]*(\s[A-Z][a-z]*)+$/, "Full name is not valid!")
        .required("Full name is required!"),
      email: Yup.string()
        .email("Invalid email address!")
        .required("Email is required (Ex: ABC@gmail.com)!"),
      dob: Yup.date()
        .max(new Date(), "Date of Birth must be in the past!")
        .required("Date of Birth is required!"),
      phone: Yup.string()
        .matches(/^[0-9]+$/, "Phone number must contain only digits")
        .required("Phone number is required!"),
      gender: Yup.string().required("Gender is required!"),
      userRole: Yup.string().required("Role is required!"),
      department: Yup.string().required("Department is required!"),
    }),
    onSubmit: async (values) => {
      const userData = {
        address: values.address,
        department: values.department?.value,
        dob: values.dob,
        email: values.email,
        fullName: values.fullName,
        gender: values.gender?.value,
        note: values.note,
        phone: values.phone,
        userRole: values.role?.value,
        userStatus: values.status?.value,
      };

      const res = await ApiUser.postUser(userData);

      console.log(res);

      if (res.success) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    },
  });

  return (
    <Container className="mb-3">
      <div className="breadcrumb__group">
        <span className="breadcrumb-link" onClick={() => navigate("/user")}>
          User List
        </span>
        <FaAngleRight />
        <span className="breadcrumb-link__active">Create user</span>
      </div>
      <div className="candidate-detail">
        <Form onSubmit={formik.handleSubmit}>
          <div className="section">
            <div className="section-personal-info">
              <Row>
                <Col xs={6}>
                  <Form.Group as={Row}>
                    <Form.Label column sm={3}>
                      <strong>Full name</strong>
                      <span style={{ color: "red" }}>*</span>
                    </Form.Label>
                    <Col sm={7}>
                      <Form.Control
                        type="text"
                        placeholder="Type a name"
                        {...formik.getFieldProps("fullName")}
                      />
                      {formik.touched.fullName && formik.errors.fullName ? (
                        <div className="text-danger">
                          {formik.errors.fullName}
                        </div>
                      ) : null}
                    </Col>
                  </Form.Group>
                </Col>
                <Col xs={6} className="mb-3">
                  <Form.Group as={Row}>
                    <Form.Label column sm={3}>
                      <strong>Email</strong>
                      <span style={{ color: "red" }}>*</span>
                    </Form.Label>
                    <Col sm={7}>
                      <Form.Control
                        type="text"
                        placeholder="Type an email"
                        {...formik.getFieldProps("email")}
                      />
                      {formik.touched.email && formik.errors.email ? (
                        <div className="text-danger">{formik.errors.email}</div>
                      ) : null}
                    </Col>
                  </Form.Group>
                </Col>
              </Row>

              {/* Second Row */}
              <Row>
                <Col xs={6}>
                  <Form.Group as={Row}>
                    <Form.Label column sm={3}>
                      <strong>D.O.B</strong>
                    </Form.Label>
                    <Col sm={7}>
                      <Form.Control
                        type="date"
                        name="dob"
                        {...formik.getFieldProps("dob")}
                      />
                      {formik.touched.dob && formik.errors.dob ? (
                        <div className="text-danger">{formik.errors.dob}</div>
                      ) : null}
                    </Col>
                  </Form.Group>
                </Col>
                <Col xs={6} className="mb-3">
                  <Form.Group as={Row}>
                    <Form.Label column sm={3}>
                      <strong>Address</strong>
                    </Form.Label>
                    <Col sm={7}>
                      <Form.Control
                        type="text"
                        name="address"
                        placeholder="Type an address"
                        {...formik.getFieldProps("address")}
                      />
                    </Col>
                  </Form.Group>
                </Col>
              </Row>

              {/* Third Row */}
              <Row>
                <Col xs={6}>
                  <Form.Group as={Row}>
                    <Form.Label column sm={3}>
                      <strong>Phone Number</strong>
                    </Form.Label>
                    <Col sm={7}>
                      <Form.Control
                        type="text"
                        name="phone"
                        placeholder="Type a phone"
                        {...formik.getFieldProps("phone")}
                      />
                      {formik.touched.phone && formik.errors.phone ? (
                        <div className="text-danger">{formik.errors.phone}</div>
                      ) : null}
                    </Col>
                  </Form.Group>
                </Col>
                <Col xs={6} className="mb-3">
                  <Form.Group as={Row}>
                    <Form.Label column sm={3}>
                      <strong>Gender</strong>
                      <span style={{ color: "red" }}>*</span>
                    </Form.Label>
                    <Col sm={7}>
                      <Select
                        value={formik.values.gender}
                        onChange={(selectedOption) =>
                          formik.setFieldValue("gender", selectedOption)
                        }
                        options={optionsGender}
                        className="basic-multi-select"
                        classNamePrefix="select"
                        placeholder="Select gender"
                      />

                      {formik.touched.gender && formik.errors.gender ? (
                        <div className="text-danger">
                          {formik.errors.gender}
                        </div>
                      ) : null}
                    </Col>
                  </Form.Group>
                </Col>
              </Row>

              {/* Fourth Row */}
              <Row>
                <Col xs={6}>
                  <Form.Group as={Row}>
                    <Form.Label column sm={3}>
                      <strong>Role</strong>
                    </Form.Label>
                    <Col sm={7}>
                      <Select
                        value={formik.values.role}
                        onChange={(selectedOption) =>
                          formik.setFieldValue("role", selectedOption)
                        }
                        options={optionsUserRole}
                        className="basic-multi-select"
                        classNamePrefix="select"
                        placeholder="Select role"
                      />
                      {formik.touched.role && formik.errors.role ? (
                        <div className="text-danger">{formik.errors.role}</div>
                      ) : null}
                    </Col>
                  </Form.Group>
                </Col>
                <Col xs={6} className="mb-3">
                  <Form.Group as={Row}>
                    <Form.Label column sm={3}>
                      <strong>Department</strong>
                      <span style={{ color: "red" }}>*</span>
                    </Form.Label>
                    <Col sm={7}>
                      <Select
                        value={formik.values.department}
                        onChange={(selectedOption) =>
                          formik.setFieldValue("department", selectedOption)
                        }
                        options={optionsDepartment}
                        className="basic-multi-select"
                        classNamePrefix="select"
                        placeholder="Select department(s)"
                      />
                      {formik.touched.department && formik.errors.department ? (
                        <div className="text-danger">
                          {formik.errors.department}
                        </div>
                      ) : null}
                    </Col>
                  </Form.Group>
                </Col>
              </Row>

              {/* Fifth Row */}
              <Row>
                <Col xs={6} className="mb-3">
                  <Form.Group as={Row}>
                    <Form.Label column sm={3}>
                      <strong>Status</strong>
                    </Form.Label>
                    <Col sm={7}>
                      <Select
                        value={{ label: "Active", value: "ACTIVE" }}
                        onChange={() => {}} // Không thực hiện hành động nào khi thay đổi
                        options={[
                          {
                            label: "Active",
                            value: "ACTIVE",
                            isDisabled: true,
                          },
                        ]}
                        className="basic-multi-select"
                        classNamePrefix="select"
                        isDisabled={true} // Disable toàn bộ Select để không thể chọn
                      />
                      {formik.touched.status && formik.errors.status ? (
                        <div className="text-danger">
                          {formik.errors.status}
                        </div>
                      ) : null}
                    </Col>
                  </Form.Group>
                </Col>

                <Col xs={6} className="mb-3">
                  <Form.Group as={Row}>
                    <Form.Label column sm={3}>
                      <strong>Note</strong>
                    </Form.Label>
                    <Col sm={7}>
                      <Form.Control
                        type="text"
                        name="note"
                        placeholder=""
                        {...formik.getFieldProps("note")}
                      />
                      {formik.touched.note && formik.errors.note ? (
                        <div className="text-danger">{formik.errors.note}</div>
                      ) : null}
                    </Col>
                  </Form.Group>
                </Col>
              </Row>
            </div>
          </div>

          {/* Submit and Cancel Buttons */}
          <Row>
            <div className="button-group">
              <button
                type="submit"
                className="button-form button-form--primary"
              >
                Submit
              </button>
              <button
                type="button"
                className="button-form button-form--secondary"
                onClick={() => navigate("/user")}
              >
                Cancel
              </button>
            </div>
          </Row>
        </Form>
      </div>
    </Container>
  );
};

export default CreateUser;
