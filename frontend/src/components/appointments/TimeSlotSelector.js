import React from 'react';

const TimeSlotSelector = ({ availableSlots, selectedSlot, onSlotSelect, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (availableSlots.length === 0) {
    return (
      <div className="text-center py-6 text-gray-600">
        <p>No available slots for this day</p>
      </div>
    );
  }

  return (
    <div className="animate-slideInUp">
      <h4 className="font-semibold text-gray-900 mb-4">Choose Time Slot</h4>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {availableSlots.map((slot, index) => (
          <button
            key={index}
            onClick={() => onSlotSelect(slot)}
            className={`
              p-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105
              ${selectedSlot === slot
                ? 'bg-blue-600 text-white ring-2 ring-blue-400'
                : 'bg-white border-2 border-blue-300 text-blue-600 hover:bg-blue-50'
              }
            `}
          >
            {slot}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TimeSlotSelector;
