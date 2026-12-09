function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    age: user.age == null ? '' : String(user.age),
    contact: user.contact,
    contactPhone: user.contactPhone,
    language: user.language,
    notificationSettings: Object.fromEntries(user.notificationSettings || [])
  };
}

module.exports = publicUser;
