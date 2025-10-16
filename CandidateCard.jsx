import React, { forwardRef, useState } from "react";

const statusColors = {
  screening: "bg-gray-400",
  applied: "bg-gray-500",
  "technical_round": "bg-blue-500",
  "hr_round": "bg-green-500",
  "on-hold": "bg-yellow-400",
  rejected: "bg-red-500",
  hired: "bg-green-600",
};

const CandidateCard = forwardRef(
  ({ candidate, selectedIds, setSelectedIds, dragHandleProps, onDelete }, ref) => {
    const [expanded, setExpanded] = useState(false);
    const isSelected = selectedIds.includes(candidate.id);

    const toggleSelect = () => {
      if (isSelected) {
        setSelectedIds(selectedIds.filter((id) => id !== candidate.id));
      } else {
        setSelectedIds([...selectedIds, candidate.id]);
      }
    };

    const normalizedStage = candidate.stage?.toLowerCase();

    return (
      <div
        ref={ref}
        {...dragHandleProps}
        className={`candidate-card p-3 mb-3 rounded shadow cursor-pointer border transition-all duration-200 relative ${
          isSelected ? "border-pink-600" : "border-gray-200"
        } bg-white hover:shadow-lg`}
      >
        {/* Multi-select Tick */}
        <div className="absolute top-2 right-2">
          <div
            onClick={(e) => {
              e.stopPropagation();
              toggleSelect();
            }}
            className={`w-5 h-5 rounded-full border flex items-center justify-center cursor-pointer ${
              isSelected ? "bg-green-500 border-green-700" : "bg-white border-gray-400"
            }`}
          >
            {isSelected && <span className="text-white text-xs">✔</span>}
          </div>
        </div>

        <div onClick={() => setExpanded(!expanded)}>
          <p className="font-semibold text-lg">{candidate.name}</p>
          <p className="text-sm text-gray-600">{candidate.email}</p>
          {candidate.contact && (
            <p className="text-sm text-gray-600">Contact: {candidate.contact}</p>
          )}

          {/* Status Badge */}
          <span
            className={`status-badge inline-block mt-2 px-2 py-1 text-xs font-bold text-white rounded ${
              statusColors[normalizedStage] || "bg-gray-300"
            }`}
          >
            {candidate.stage || "N/A"}
          </span>

          {candidate.stage === "hired" && candidate.joining_date && (
            <p className="text-sm text-green-700 mt-1">
              Joining Date: {candidate.joining_date}
            </p>
          )}
        </div>

        {/* Expanded Overlay */}
        {expanded && (
          <div className="expanded-card mt-3 p-3 bg-gray-50 rounded border border-gray-200">
            <p><strong>Position:</strong> {candidate.position}</p>
            {candidate.dob && <p><strong>DOB:</strong> {candidate.dob}</p>}
            {candidate.experience && <p><strong>Experience:</strong> {candidate.experience} yrs</p>}
            {candidate.skills && <p><strong>Skills:</strong> {candidate.skills.join(", ")}</p>}
            {candidate.resume && (
              <p>
                <strong>Resume:</strong>{" "}
                <a href={candidate.resume} target="_blank" className="text-blue-600 underline">View</a>
              </p>
            )}
            {candidate.tech_interview_date && (
              <p><strong>Tech Interview:</strong> {candidate.tech_interview_date}</p>
            )}
            {candidate.hr_interview_date && (
              <p><strong>HR Interview:</strong> {candidate.hr_interview_date}</p>
            )}
            {candidate.document_deadline && (
              <p><strong>Document Submission:</strong> {candidate.document_deadline}</p>
            )}
            {candidate.joining_date && (
              <p><strong>Joining Date:</strong> {candidate.joining_date}</p>
            )}

            {/* Optional Delete / Archive Buttons */}
            <div className="flex gap-2 mt-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(candidate.id);
                }}
                className="px-2 py-1 bg-red-500 text-white rounded text-xs"
              >
                Delete
              </button>
              <button
                onClick={(e) => e.stopPropagation()}
                className="px-2 py-1 bg-gray-400 text-white rounded text-xs"
              >
                Archive
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
);

export default CandidateCard;
