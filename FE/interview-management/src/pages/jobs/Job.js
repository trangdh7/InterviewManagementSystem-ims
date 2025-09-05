import React, { useContext, useEffect, useState } from "react";
import SearchJob from "./SearchJob";
import { Alert, Button, Col, Row } from "react-bootstrap";
import JobsList from "../jobs/JobsList";
import "../../assets/css/job-css/Job.css";


import { AuthContext } from "~/contexts/auth/AuthContext";

import { fetchAllJobs } from "~/services/jobApi";



export default function Job() {
  const [data, setData] = useState([]);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [jobs, setJobs] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchAllJobs().then(response => setJobs(response.data)).catch(error => console.error(error));
  }, []);

  

  
  const handleAlertClose = () => setShowAlert(false);

  return (
    <div className="App">

      <div className="breadcrumb__group">
        <span
          className="breadcrumb-link"
         
        >
          Jobs List
        </span>
      </div>


      
      <JobsList jobs={jobs} />
      {/* <Pagination /> */}

      {/* <div className="alert-job">
        <Alert
          show={showAlert}
          variant={alertMessage.includes("Error") ? "danger" : "success"}
          onClose={handleAlertClose}
          dismissible
        >
          <Alert.Heading>{alertMessage.includes("Error") ? "Error" : "Success"}</Alert.Heading>
          <p>{alertMessage}</p>
        </Alert>
      </div> */}
    </div>
  );
}
