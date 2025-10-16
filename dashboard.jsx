import React, { useEffect, useState } from "react";
import axios from "axios";
import CandidateCard from "./CandidateCard";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";

const stages = ["Applied", "Screening", "Interview", "Onboarding"];

const Dashboard = () => {
  const [candidates, setCandidates] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);

  // Fetch candidates
  useEffect(() => {
    axios.get("http://localhost:8000/getCandidates") // update URL if needed
      .then((res) => setCandidates(res.data))
      .catch((err) => console.error(err));
  }, []);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  // Drag & drop handler
  const onDragEnd = (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;

    const movedCandidate = candidates.find(c => c.id.toString() === draggableId);
    movedCandidate.status = stages[destination.droppableId];

    // Update backend
    axios.put(`http://localhost:8000/updateCandidate/${movedCandidate.id}`, movedCandidate)
      .catch((err) => console.error(err));

    // Update frontend
    setCandidates((prev) =>
      prev.map(c => (c.id === movedCandidate.id ? movedCandidate : c))
    );
  };

  return (
    <div className="p-6 grid grid-cols-4 gap-4">
      <DragDropContext onDragEnd={onDragEnd}>
        {stages.map((stage, index) => (
          <Droppable key={stage} droppableId={index.toString()}>
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="bg-pink-100 rounded-md p-4 min-h-[80vh]"
              >
                <h2 className="font-bold text-pink-700 text-lg mb-4">{stage}</h2>
                {candidates
                  .filter((c) => c.status === stage)
                  .map((candidate, idx) => (
                    <Draggable
                      key={candidate.id}
                      draggableId={candidate.id.toString()}
                      index={idx}
                    >
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <CandidateCard
                            candidate={candidate}
                            isSelected={selectedIds.includes(candidate.id)}
                            toggleSelect={toggleSelect}
                          />
                        </div>
                      )}
                    </Draggable>
                  ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        ))}
      </DragDropContext>
    </div>
  );
};

export default Dashboard;
