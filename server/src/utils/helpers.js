import mongoose from 'mongoose';

/**
 * Generate a sequential and strictly unique complaint ID formatted as CMP-YYYY-XXXX
 */
export const generateComplaintId = async (ComplaintModel) => {
  const currentYear = new Date().getFullYear();
  const prefix = `CMP-${currentYear}-`;
  
  // Find highest complaint ID for current year by sorting by complaintId
  const lastComplaint = await ComplaintModel.findOne({
    complaintId: new RegExp(`^${prefix}`)
  }).sort({ complaintId: -1 });

  let nextSequence = 1;
  if (lastComplaint && lastComplaint.complaintId) {
    const parts = lastComplaint.complaintId.split('-');
    if (parts.length === 3) {
      const parsedSeq = parseInt(parts[2], 10);
      if (!isNaN(parsedSeq)) {
        nextSequence = parsedSeq + 1;
      }
    }
  }

  // Safety check to guarantee candidate ID doesn't already exist
  let candidateId = `${prefix}${String(nextSequence).padStart(4, '0')}`;
  while (await ComplaintModel.exists({ complaintId: candidateId })) {
    nextSequence += 1;
    candidateId = `${prefix}${String(nextSequence).padStart(4, '0')}`;
  }

  return candidateId;
};

/**
 * Standard API response helper
 */
export const apiResponse = (res, statusCode, success, message, data = null) => {
  return res.status(statusCode).json({
    success,
    message,
    data,
  });
};
