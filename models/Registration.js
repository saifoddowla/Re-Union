const mongoose = require('mongoose');

const TSHIRT_SIZES = ['', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];

// One accompanying attendee (পরিবার/সন্তান/স্ত্রী ইত্যাদি) brought by the registrant.
// Each guest carries their OWN t-shirt size and an age-based fee (৪ বছর পর্যন্ত ফ্রি).
const guestSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    age: { type: Number, min: 0, default: null },
    relation: { type: String, trim: true, default: '' }, // স্ত্রী / সন্তান / আত্মীয় / অন্যান্য
    tshirtSize: { type: String, enum: TSHIRT_SIZES, default: '' },
    fee: { type: Number, default: 0, min: 0 }, // 0 if age <= 4, else FAMILY_MEMBER_FEE
  },
  { _id: false }
);

const registrationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true, index: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    batch: { type: Number, required: true, index: true },
    profession: { type: String, default: '' },
    fatherName: { type: String, trim: true, default: '' },
    photo: { type: String, default: '' },
    currentAddress: { type: String, default: '' },
    permanentAddress: { type: String, default: '' },

    // Survey — member's preferred event date (registration form)
    eventDatePreference: { type: String, default: '' },

    // Paper-form fields (পুনর্মিলনী রেজিস্ট্রেশন ফরম)
    formNo: { type: String, trim: true, default: '' },
    // Auto registration id shown on the form/slip: "<batch>-<serial>" e.g. 2005-0001
    regCode: { type: String, trim: true, default: '' },
    familyMembers: { type: Number, default: 0, min: 0 }, // participating family members (= guests.length)
    // Per-person details for each accompanying attendee. familyMembers stays as the
    // count (guests.length) so all existing readers keep working unchanged.
    guests: { type: [guestSchema], default: [] },
    totalPeople: { type: Number, default: 1, min: 1 }, // 1 + familyMembers
    donation: { type: Number, default: 0, min: 0 }, // বিশেষ অনুদান
    donationWords: { type: String, trim: true, default: '' },
    amountWords: { type: String, trim: true, default: '' }, // total amount in words
    tshirtSize: { type: String, enum: ['', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'], default: '' },

    fee: { type: Number, default: 1000 },

    payment: {
      method: { type: String, enum: ['bkash', 'nagad', 'rocket', 'cash'], required: true },
      // Optional for cash deposits (নগদ টাকা জমা) — no transaction id exists there.
      transactionId: { type: String, trim: true, default: '' },
      screenshot: { type: String, default: '' },
      amount: { type: Number, default: 1000 },
      status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
    },

    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
    reviewNote: { type: String, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,

    memberId: { type: String, default: '' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // created on approval

    // How this registration entered the system. 'offline' = a paper-form registrant
    // that a moderator/admin entered manually (cash paid in person). addedBy* record
    // WHO entered it, so offline entries are always traceable.
    source: { type: String, enum: ['online', 'offline'], default: 'online' },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    addedByName: { type: String, default: '' },
    addedByRole: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Registration', registrationSchema);
