"use client";

import { useState } from "react";
import { Minus, Plus, Snowflake, Sun } from "lucide-react";

export default function IntegerExplorer() {
  const [temperature, setTemperature] = useState(-3);
  const position = ((temperature + 10) / 22) * 100;
  const mercury = ((temperature + 10) / 22) * 100;

  return (
    <div className="lab integer-lab">
      <div className="lab-heading"><span className="lab-tag">AUSPROBIEREN</span><span>Was passiert unter null?</span></div>
      <div className="integer-stage">
        <div className="thermometer" aria-hidden="true">
          <div className="thermo-scale">{[10, 5, 0, -5, -10].map((n) => <span key={n}>{n}</span>)}</div>
          <div className="thermo-tube"><div className="thermo-mercury" style={{ height: `${mercury}%` }} /><i className="zero-line" style={{ bottom: `${(10 / 22) * 100}%` }} /></div>
          <div className="thermo-bulb" />
        </div>
        <div className="weather-scene">
          <div className="weather-icon">{temperature < 5 ? <Snowflake size={42} /> : <Sun size={42} />}</div>
          <span className="weather-place">INNSBRUCK · WINTERMORGEN</span>
          <strong>{temperature > 0 ? "+" : ""}{temperature}<sup>°C</sup></strong>
          <p>{temperature < 0 ? <><b>{Math.abs(temperature)} Grad unter null.</b><br />Das Minus gibt die Richtung an.</> : temperature === 0 ? <><b>Genau am Gefrierpunkt.</b><br />Null Grad heißt nicht „keine Temperatur“.</> : <><b>{temperature} Grad über null.</b><br />Positive Zahlen kennst du schon.</>}</p>
        </div>
      </div>
      <div className="lab-controls">
        <div className="stepper"><button type="button" onClick={() => setTemperature(Math.max(-10, temperature - 1))} disabled={temperature === -10} aria-label="Temperatur senken"><Minus size={17} /></button><span>Temperatur</span><button type="button" onClick={() => setTemperature(Math.min(12, temperature + 1))} disabled={temperature === 12} aria-label="Temperatur erhöhen"><Plus size={17} /></button></div>
      </div>
      <div className="mini-number-line" aria-label={`Zahl ${temperature} auf dem Zahlenstrahl von minus 10 bis 12`}>
        <div className="line-labels"><span>−10</span><span>−5</span><span>0</span><span>+5</span><span>+10</span></div>
        <div className="line-track"><i className="zero-tick" style={{ left: `${(10 / 22) * 100}%` }} /><span className="number-marker" style={{ left: `${position}%` }}>{temperature}</span></div>
      </div>
      <div className="lab-formula"><span>ℤ = { "{ …, −3, −2, −1, 0, 1, 2, 3, … }" }</span><small>Das ℤ kommt vom deutschen Wort „Zahl“. Zu jeder positiven Zahl gibt es ein Gegenstück unter null.</small></div>
    </div>
  );
}
