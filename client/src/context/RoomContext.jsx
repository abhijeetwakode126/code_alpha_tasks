import { createContext, useContext, useState } from 'react';

const RoomContext = createContext(null);

export const RoomProvider = ({ children }) => {
  const [room,         setRoom]         = useState(null);
  const [participants, setParticipants] = useState([]);
  const [activeTab,    setActiveTab]    = useState('video');

  const addParticipant = (participant) => {
    setParticipants((prev) => {
      // Avoid duplicates by socketId
      const exists = prev.find((p) => p.socketId === participant.socketId);
      if (exists) return prev;
      return [...prev, participant];
    });
  };

  const removeParticipant = (socketId) => {
    setParticipants((prev) => prev.filter((p) => p.socketId !== socketId));
  };

  return (
    <RoomContext.Provider
      value={{
        room,
        setRoom,
        participants,
        setParticipants,
        addParticipant,
        removeParticipant,
        activeTab,
        setActiveTab,
      }}
    >
      {children}
    </RoomContext.Provider>
  );
};

export const useRoom = () => {
  const ctx = useContext(RoomContext);
  if (!ctx) throw new Error('useRoom must be used within RoomProvider');
  return ctx;
};