import React, { useState, useEffect } from "react";
import axios from "axios";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import CandidateCard from "./components/CandidateCard";
import "./App.css";

// Stages
const stages = [
  { id: "screening", title: "Sourced" },
  { id: "application_received", title: "Applied" },
  { id: "technical_round", title: "Technical Interview Round" },
  { id: "hr_round", title: "HR ROUND" },
  { id: "offer_set", title: "On-boarding" },
  { id: "hired", title: "Hired" },
];

export default function App() {
  const [candidates, setCandidates] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCandidate, setNewCandidate] = useState({
    name: "",
    email: "",
    position: "",
    stage: "screening",
    status: "applied",
  });
  const [searchName, setSearchName] = useState("");
  const [activeTab, setActiveTab] = useState("candidate"); // default tab

  // Fetch candidates
  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/candidates/")
      .then((res) => setCandidates(res.data))
      .catch((err) => console.error(err));
  }, []);

  // Drag & Drop handler
  const onDragEnd = (result) => {
    const { destination, draggableId } = result;
    if (!destination) return;

    const draggedCandidate = candidates.find((c) => c.id.toString() === draggableId);
    const newStage =  destination.droppableId;

    // Backend update
    axios
      .patch(`http://127.0.0.1:8000/candidates/${draggedCandidate.id}/stage`, {
        stage: newStage,
      })
      .catch((err) => console.error(err));

    // Frontend update
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === draggedCandidate.id ? { ...c, stage: newStage } : c
      )
    );
  };

  // Add candidate
  const handleAddCandidate = (e) => {
    e.preventDefault();
    axios
      .post("http://127.0.0.1:8000/candidates/", newCandidate)
      .then((res) => {
        setCandidates([...candidates, ...res.data]);
        setShowAddForm(false);
        setNewCandidate({
          name: "",
          email: "",
          position: "",
          stage: "screening",
          status: "applied",
        });
      })
      .catch((err) => console.error(err));
  };

  // Bulk move
  const moveSelectedToStage = (stageId) => {
    selectedIds.forEach((id) => {
      axios
        .patch(`http://127.0.0.1:8000/candidates/${id}/stage`, { stage: stageId })
        .catch((err) => console.error(err));
    });
    setCandidates((prev) =>
      prev.map((c) =>
        selectedIds.includes(c.id) ? { ...c, stage: stageId } : c
      )
    );
    setSelectedIds([]);
  };

  // Delete candidate
  const handleDelete = (id) => {
    axios
      .delete(`http://127.0.0.1:8000/candidates/${id}`)
      .then(() => setCandidates(candidates.filter((c) => c.id !== id)))
      .catch((err) => console.error(err));
  };

  // Filter by search
  const filteredCandidates = candidates.filter((c) =>
    c.name.toLowerCase().includes(searchName.toLowerCase())
  );

  return (
    <div className="app-container flex">
      {/* Sidebar */}
      <aside className="sidebar p-4 w-64 min-h-screen bg-[#883FAB] text-white flex flex-col">
        <h2 className="logo text-2xl font-bold mb-6">e-Zest Solutions</h2>

        <div className="menu-section mb-6">
          <h4 className="font-semibold mb-2">Main Menu</h4>
          <ul>
            <li className="mb-1 cursor-pointer">Dashboard</li>
            <li className="mb-1 cursor-pointer font-bold text-white">
              Recruitment
            </li>
            <li className="mb-1 cursor-pointer">Schedule</li>
            <li className="mb-1 cursor-pointer">Calendar</li>
          </ul>
        </div>

        <div className="menu-section mb-6">
          <h4 className="font-semibold mb-2">Departments</h4>
          <ul>
            <li>Sales & Marketing</li>
            <li>Finance</li>
            <li>Operation</li>
            <li>HR</li>
            <li>Information Technology</li>
          </ul>
        </div>

        <div className="hr-info mt-auto text-sm">
          <p>HR logged in:</p>
          <p>
            <strong>Name:</strong> Komal
          </p>
          <p>
            <strong>Email:</strong> komal@ezest.com
          </p>
        </div>

        {/* Calendar */}
        <div className="calendar mt-6 bg-white p-2 rounded text-black text-sm">
          <h4 className="font-bold mb-2 text-[#883FAB]">Upcoming Events</h4>
          <ul>
            {candidates.map((c) => (
              <>
                {c.tech_interview_date && (
                  <li key={c.id + "_tech"}>
                    {c.name}: Tech Interview - {c.tech_interview_date}
                  </li>
                )}
                {c.hr_interview_date && (
                  <li key={c.id + "_hr"}>
                    {c.name}: HR Interview - {c.hr_interview_date}
                  </li>
                )}
                {c.document_deadline && (
                  <li key={c.id + "_doc"}>
                    {c.name}: Document Submission - {c.document_deadline}
                  </li>
                )}
                {c.joining_date && (
                  <li key={c.id + "_joining"}>
                    {c.name}: Joining Date - {c.joining_date}
                  </li>
                )}
              </>
            ))}
          </ul>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content flex-1 p-6 bg-gray-50">
        <header className="top-header flex justify-between items-center mb-4">
          <input
            type="text"
            placeholder="Search candidate"
            className="search-bar p-2 rounded border border-gray-300"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
          />
          <h1 className="page-title text-2xl font-bold text-[#883FAB] flex items-center gap-2">
            <span>🧑‍💼</span> HR Recruitment Pipeline
          </h1>
        </header>

        {/* Tabs */}
        <div className="tabs flex gap-4 mb-6">
          <button
            className={`px-3 py-1 rounded font-semibold ${
              activeTab === "job" ? "bg-[#883FAB] text-white" : "bg-gray-200"
            }`}
            onClick={() => setActiveTab("job")}
          >
            Job Description
          </button>
          <button
            className={`px-3 py-1 rounded font-semibold ${
              activeTab === "candidate" ? "bg-[#883FAB] text-white" : "bg-gray-200"
            }`}
            onClick={() => setActiveTab("candidate")}
          >
            Candidate
          </button>
        </div>

        {/* Job Description Tab */}
        {activeTab === "job" && (
          <div className="bg-white p-4 rounded shadow"> {/* Blank page */}
            <p className="text-gray-500">No Job Description yet.</p>
          </div>
        )}

        {/* Candidate Tab */}
        {activeTab === "candidate" && (
          <>
            <div className="sub-header flex flex-wrap items-center gap-4 mb-6">
              {selectedIds.length > 0 && (
                <div className="flex gap-2 items-center ml-auto">
                  {stages.map((stage) => (
                    <button
                      key={stage.id}
                      className="px-3 py-1 bg-[#883FAB] text-white rounded"
                      onClick={() => moveSelectedToStage(stage.id)}
                    >
                      Move to {stage.title}
                    </button>
                  ))}
                </div>
              )}

              <button
                className="px-3 py-1 bg-[#883FAB] text-white rounded ml-auto"
                onClick={() => setShowAddForm(!showAddForm)}
              >
                Add Candidate
              </button>
            </div>

            {showAddForm && (
              <form
                className="bg-white p-4 rounded shadow mb-4"
                onSubmit={handleAddCandidate}
              >
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    placeholder="Name"
                    value={newCandidate.name}
                    onChange={(e) =>
                      setNewCandidate({ ...newCandidate, name: e.target.value })
                    }
                    className="p-2 border rounded"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={newCandidate.email}
                    onChange={(e) =>
                      setNewCandidate({ ...newCandidate, email: e.target.value })
                    }
                    className="p-2 border rounded"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Position"
                    value={newCandidate.position}
                    onChange={(e) =>
                      setNewCandidate({ ...newCandidate, position: e.target.value })
                    }
                    className="p-2 border rounded"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 bg-[#883FAB] text-white rounded"
                  >
                    Add
                  </button>
                </div>
              </form>
            )}

            <DragDropContext onDragEnd={onDragEnd}>
              <div className="pipeline flex gap-4 overflow-x-auto">
                {stages.map((stage, index) => (
                  <Droppable key={stage.id} droppableId={stage.id}>
                    {(provided) => (
                      <div
                        className="pipeline-column bg-white p-3 rounded min-w-[250px] shadow"
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                      >
                        <h3 className="font-bold text-[#883FAB] mb-2">{stage.title}</h3>

                        {filteredCandidates
                          .filter(
                            (c) =>
                              c.stage?.toLowerCase() === stage.id)
                          .map((candidate, idx) => (
                            <Draggable
                              key={candidate.id}
                              draggableId={candidate.id.toString()}
                              index={idx}
                            >
                              {(providedDrag) => (
                                <CandidateCard
                                  ref={providedDrag.innerRef}
                                  dragHandleProps={providedDrag.dragHandleProps}
                                  candidate={candidate}
                                  selectedIds={selectedIds}
                                  setSelectedIds={setSelectedIds}
                                  onDelete={handleDelete}
                                />
                              )}
                            </Draggable>
                          ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                ))}
              </div>
            </DragDropContext>
          </>
        )}
      </main>
    </div>
  );
}
