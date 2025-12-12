exports.registerErrors = (err) => {
  let errors = { email: "", password: "", telephone: "" };

  // Email déjà utilisé
  if (err.code === 11000 && err.keyPattern.email) {
    errors.email = "Cet email est déjà utilisé";
  }

  // Téléphone déjà utilisé
  if (err.code === 11000 && err.keyPattern.telephone) {
    errors.telephone = "Ce numéro de téléphone est déjà utilisé";
  }

  // Erreurs de validation
  if (err.message.includes("User validation failed")) {
    Object.values(err.errors).forEach(({ properties }) => {
      if (properties) {
        errors[properties.path] = properties.message;
      }
    });
  }

  return errors;
};

exports.loginErrors = (err) => {
  let errors = { identifiant: "", password: "" };

  if (err.message.includes("Identifiants incorrects")) {
    errors.identifiant = "Email ou téléphone incorrect";
  }

  if (err.message.includes("Mot de passe incorrect")) {
    errors.password = "Mot de passe incorrect";
  }

  return errors;
};
