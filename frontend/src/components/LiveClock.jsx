import React, { useEffect, useState } from 'react';
import styled from 'styled-components';

const ClockWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  .material-symbols-outlined {
    font-size: 18px;
    color: #bdc2ff;
  }

  .clock-text {
    font-family: 'Source Code Pro', monospace;
    font-size: 13px;
    line-height: 18px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    color: #ffffff;
    letter-spacing: 0.01em;
  }
`;

const formatStandardDateTime = (date) => {
  const datePart = date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const timePart = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
  return `${datePart} · ${timePart}`;
};

const LiveClock = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <ClockWrapper>
      <span className="material-symbols-outlined" aria-hidden="true">schedule</span>
      <span className="clock-text">{formatStandardDateTime(now)}</span>
    </ClockWrapper>
  );
};

export default LiveClock;
