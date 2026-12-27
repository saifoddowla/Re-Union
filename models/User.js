const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'নাম আবশ্যক'], trim: true, maxlength: 120 },
    mobile: {
      type: String,
      required: [true, 'মোবাইল নম্বর আবশ্যক'],
      unique: true,
      trim: true,
      match: [/^01[3-9]\d{8}$/, 'সঠিক মোবাইল নম্বর দিন'],
    },
    email: { type: String, trim: true, lowercase: true, default: '' },
    password: { type: String, required: true, minlength: 6, select: false },
    // `owner` = the site owner's hidden super-admin. It is NEVER shown, edited, or
    // removed through the admin panel (filtered out of every list + protected in
    // every mutation) and is provisioned only from server env — see utils/ensureOwner.
    role: { type: String, enum: ['member', 'moderator', 'admin', 'owner'], default: 'member', index: true },
    memberId: { type: String, unique: true, sparse: true },
    batch: { type: Number, index: true }, // graduation/SSC year
    profession: { type: String, trim: true, default: '' },
    photo: { type: String, default: '' },
    currentAddress: { type: String, default: '' },
    permanentAddress: { type: String, default: '' },
    status: { type: String, enum: ['active', 'blocked'], default: 'active' },
    paymentStatus: { type: String, enum: ['unverified', 'verified'], default: 'unverified' },
    registration: { type: mongoose.Schema.Types.ObjectId, ref: 'Registration' },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toPublic = function toPublic() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
