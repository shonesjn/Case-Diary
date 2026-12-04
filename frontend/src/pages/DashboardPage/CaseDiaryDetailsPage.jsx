import React, { useEffect, useState } from "react";
import axios from "axios";
import styled from 'styled-components';
import { useLocation, useNavigate } from 'react-router-dom';

// Styled Components
const Container = styled.div`
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  font-family: 'Poppins', sans-serif;
`;

const Title = styled.h2`
  margin-bottom: 20px;
  color: #2a3272;
  font-size: 1.8rem;
`;

const SectionTitle = styled.h3`
  color: #2a3272;
  margin-top: 20px;
  margin-bottom: 10px;
  font-size: 1.3rem;
`;

const DetailItem = styled.p`
  margin: 8px 0;
  line-height: 1.5;

  strong {
    font-weight: 600;
    color: #333;
  }
`;

const CaseDiaryList = styled.div`
  margin-bottom: 20px;
`;

const CaseEntry = styled.div`
  margin-bottom: 10px;

  label {
    font-weight: bold;
  }

  span {
    margin-left: 10px;
  }
`;

const AddCaseDiarySection = styled.div`
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #ccc;
  text-align: center;
`;

const Button = styled.button`
  background-color: #2a3272;
  color: white;
  border: none;
  padding: 10px 15px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
  margin-top: 15px;

  &:hover {
    background-color: #1e2555;
  }
`;

const LoadingMessage = styled.p`
  font-size: 1.1rem;
  color: #666;
  text-align: center;
  padding: 20px;
`;

const CaseDiaryDetailsPage = () => {
  const [caseDetails, setCaseDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const firNumber = location.state?.firNumber;
  const caseDiaryNumber = location.state?.caseDiaryNumber;
  const caseDiaryIndex = location.state?.caseDiaryIndex;

  useEffect(() => {
    const fetchCaseDetails = async () => {
      if (!firNumber) {
        setError("FIR number was not provided. Please select a case from the dashboard.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`http://localhost:5000/api/case/getCaseDiaryEntries/${firNumber}`);
        if (response.data.success && Array.isArray(response.data.data)) {
          const entries = response.data.data;
          const entry =
            (caseDiaryIndex !== undefined && entries[caseDiaryIndex]) ||
            entries.find((e) => String(e.caseDiaryNumber) === String(caseDiaryNumber));

          if (entry) {
            setCaseDetails({ ...entry, firNumber });
          } else {
            setError("Case diary entry not found.");
          }
        } else {
          setError("Failed to fetch case diary details.");
        }
      } catch (err) {
        console.error("Error fetching case details:", err);
        setError(err.response?.data?.error || err.response?.data?.message || "Error fetching case details.");
      } finally {
        setLoading(false);
      }
    };

    fetchCaseDetails();
  }, [firNumber, caseDiaryNumber, caseDiaryIndex]);

  if (loading) {
    return <LoadingMessage>Loading case details...</LoadingMessage>;
  }

  if (error || !caseDetails) {
    return (
      <Container>
        <Title>CASE DIARY</Title>
        <DetailItem>{error || "No case diary details found."}</DetailItem>
        <Button onClick={() => navigate('/case-details', { state: { selectedFIR: firNumber } })}>
          Back to Case Details
        </Button>
      </Container>
    );
  }

  return (
    <Container>
      <Title>CASE DIARY</Title>
      <DetailItem><strong>Police Station:</strong> {caseDetails.policeStationName}</DetailItem>
      <DetailItem><strong>District:</strong> {caseDetails.policeStationDistrict}</DetailItem>
      <DetailItem><strong>FIR Number:</strong> {caseDetails.firNumber}</DetailItem>
      <DetailItem><strong>Case Diary Number:</strong> {caseDetails.caseDiaryNumber}</DetailItem>

      <SectionTitle>Incident Details:</SectionTitle>
      <DetailItem><strong>Date of Occurrence:</strong> {caseDetails.dateOfOccurrence}</DetailItem>
      <DetailItem><strong>Place of Occurrence:</strong> {caseDetails.placeOfOccurrence}</DetailItem>
      <DetailItem><strong>Case Diary Creation Date:</strong> {caseDetails.caseDiaryDateTime}</DetailItem>
      <DetailItem><strong>Case Reported Date:</strong> {caseDetails.caseReportedDate}</DetailItem>
      <DetailItem><strong>Last Case Diary Date:</strong> {caseDetails.lastentry}</DetailItem>

      <SectionTitle>Complainant Details:</SectionTitle>
      <DetailItem>{caseDetails.complainantDetails}</DetailItem>

      <SectionTitle>Accused Details:</SectionTitle>
      <DetailItem>{caseDetails.accusedDetails}</DetailItem>

      <SectionTitle>Lost Property:</SectionTitle>
      <DetailItem>{caseDetails.lostProperty}</DetailItem>

      <SectionTitle>Deceased/Missing Person:</SectionTitle>
      <DetailItem>{caseDetails.deceasedOrMissingDetails}</DetailItem>

      <SectionTitle>Witness Details:</SectionTitle>
      <DetailItem>{caseDetails.witnessDetails}</DetailItem>

      <SectionTitle>Places Visited:</SectionTitle>
      <DetailItem>{caseDetails.placesVisited}</DetailItem>

      <SectionTitle>Brief of Case:</SectionTitle>
      <DetailItem>{caseDetails.briefOfCase}</DetailItem>

      <SectionTitle>Statement Description:</SectionTitle>
      <DetailItem>{caseDetails.statementDescription}</DetailItem>

      <Button onClick={() => navigate('/case-details', { state: { selectedFIR: firNumber } })}>
        Back to Case Details
      </Button>
    </Container>
  );
};

export default CaseDiaryDetailsPage;