const mongoose = require('mongoose');

// Singleton document holding all site-wide, admin-editable configuration.
// Everything the public site renders for identity/contact/event/hero comes from here.
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },

    // Identity
    siteName: { type: String, default: 'পুনর্মিলনী ২০২৬' },
    schoolName: { type: String, default: 'বয়ড়া ইসরাইল আহম্মদ উচ্চ বিদ্যালয়' },
    schoolShort: { type: String, default: 'বি' },
    slogan: { type: String, default: 'শৈশবের স্মৃতি, আজীবনের বন্ধন' },
    established: { type: Number, default: 1971 },
    location: { type: String, default: 'সরিষাবাড়ী, জামালপুর' },
    logo: { type: String, default: '' },

    // Contact
    address: { type: String, default: 'বয়ড়া, সরিষাবাড়ী, জামালপুর-২০৫০' },
    phone: { type: String, default: '01712-345678' },
    email: { type: String, default: 'reunion2026@biahsreunion.com' },
    facebook: { type: String, default: 'https://facebook.com' },

    // Event
    eventDate: { type: String, default: '2026-11-27T10:00:00+06:00' },
    eventDateLabel: { type: String, default: '২৭ নভেম্বর ২০২৬' },
    registrationFee: { type: Number, default: 1000 },

    // Event-date voting: admin fixes up to 3 candidate dates; approved members
    // vote for one or propose their own. Empty = voting not open yet.
    eventDateOptions: { type: [String], default: [] },

    // Hero
    heroTitleLine1: { type: String, default: 'পুনর্মিলনী' },
    heroTitleLine2: { type: String, default: '২০২৬' },
    heroSubtitle: { type: String, default: '' },

    // Leadership messages (বাণী) — প্রধান শিক্ষক / সহকারী প্রধান শিক্ষক / সহকারী শিক্ষক
    // etc. Shown on the homepage. Admin adds name, designation, message + photo.
    leaderMessages: {
      type: [
        {
          name: { type: String, default: '' },
          designation: { type: String, default: '' },
          message: { type: String, default: '' },
          photo: { type: String, default: '' },
        },
      ],
      default: [],
    },

    // Payment receiving numbers (shown on registration page)
    paymentNumbers: {
      bkash: { type: String, default: '01712-345678' },
      nagad: { type: String, default: '01712-345678' },
      rocket: { type: String, default: '01712-345678' },
    },

    // Feature toggles
    registrationOpen: { type: Boolean, default: true },

    // Auto-incrementing serial for the paper registration form's "ফরম নং".
    regFormSeq: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Always return (creating if needed) the single settings doc.
settingsSchema.statics.getSingleton = async function getSingleton() {
  let doc = await this.findOne({ key: 'main' });
  if (!doc) doc = await this.create({ key: 'main' });
  return doc;
};

module.exports = mongoose.model('Settings', settingsSchema);
