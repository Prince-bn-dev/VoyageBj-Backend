const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { sendMail } = require("../Utils/mail");
const { sendSms, generateSmsCode } = require("../Utils/sms");
const { registerErrors, loginErrors } = require("../Utils/error");

const JWT_SECRET = process.env.JWT_SECRET;

exports.register = async (req, res) => {
  const {
    role,
    email,
    password,
    telephone,
    npi,
    nom,
    prenom,
    age,
    nomEntreprise,
    ifu,
    rccm,
  } = req.body;

  try {
    if (!email && !telephone && npi) {
      return res
        .status(400)
        .json({ message: "Email ou téléphone ou NPI requis." });
    }

    if (!role || !["admin", "compagnie", "client"].includes(role)) {
      return res.status(400).json({ message: "Rôle invalide." });
    }

    const query = [];
    if (email) query.push({ email });
    if (telephone) query.push({ telephone });

    const existingUser = await User.findOne({ $or: query });

    if (existingUser) {
      if (email && existingUser.email === email) {
        return res.status(400).json({ message: "Email déjà utilisé." });
      }
      if (telephone && existingUser.telephone === telephone) {
        return res.status(400).json({ message: "Téléphone déjà utilisé." });
      }
    }

    const userData = {
      role,
      email,
      password,
      telephone,
      npi,
    };

    if (role === "client") {
      if (!nom || !prenom || !age) {
        return res.status(400).json({
          message: "Nom, prénom et âge requis pour un client.",
        });
      }
      userData.nom = nom;
      userData.prenom = prenom;
      userData.age = age;
    }

    if (role === "compagnie") {
      if (!nomEntreprise || !ifu || !rccm) {
        return res.status(400).json({
          message: "Nom entreprise, IFU et RCCM requis pour une compagnie.",
        });
      }
      userData.nomEntreprise = nomEntreprise;
      userData.ifu = ifu;
      userData.rccm = rccm;
    }

    if (email) {
      const emailToken = jwt.sign({ email }, JWT_SECRET, { expiresIn: "24h" });
      userData.emailVerificationToken = emailToken;
      userData.emailVerificationExpires = new Date(
        Date.now() + 24 * 60 * 60 * 1000
      );

      await sendMail(
        email,
        "Vérification de votre adresse email - VoyageBj",
        `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #007bff;">Bienvenue sur VoyageBj !</h2>
            <p>Bonjour ${role === "client" ? nom : nomEntreprise},</p>
            
            <p>Merci d'avoir créé un compte sur VoyageBj ! Pour activer votre compte, veuillez vérifier votre adresse email en cliquant sur le lien ci-dessous :</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.CLIENT_URL}/verify-email/${emailToken}" 
                 style="background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Vérifier mon email
              </a>
            </div>
            
            <p style="color: #666; font-size: 14px;">
              Si vous n'avez pas créé de compte, veuillez ignorer cet email.
            </p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="color: #999; font-size: 12px;">
              Cordialement,<br />
              L'équipe VoyageBj
            </p>
          </div>
        `
      );
    }

    if (!email && telephone) {
      const smsCode = generateSmsCode();
      userData.smsCode = smsCode;
      userData.smsCodeExpires = new Date(Date.now() + 10 * 60 * 1000);

      await sendSms(
        telephone,
        `VoyageBj: Votre code de vérification est ${smsCode}`
      );
    }

    const user = await User.create(userData);

    if (role === "compagnie") {
      const admins = await User.find({ role: "admin" });
    }

    return res.status(201).json({
      message: email
        ? "Compte créé. Vérifiez votre email pour l'activer."
        : "Compte créé. Un code SMS a été envoyé.",
      userId: user._id,
      role: user.role,
    });
  } catch (err) {
    console.error("Erreur lors de l'inscription :", err);
    const errors = registerErrors(err);
    return res.status(500).json({ errors });
  }
};

exports.login = async (req, res) => {
  const { identifiant, password } = req.body;

  try {
    if (!identifiant || !password) {
      return res.status(400).json({
        message: "Identifiant et mot de passe requis.",
      });
    }

    const user = await User.findOne({
      $or: [{ email: identifiant }, { telephone: identifiant }],
    });

    if (!user) {
      return res.status(401).json({ message: "Identifiants incorrects." });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        message: "Veuillez vérifier votre email avant de vous connecter.",
      });
    }

    if (user.role === "compagnie" && !user.isApprovedByAdmin) {
      return res.status(403).json({
        message:
          "Votre compte est en attente d'approbation par l'administrateur.",
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Mot de passe incorrect." });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        email: user.email,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Connexion réussie",
      token,
      user: {
        id: user._id,
        role: user.role,
        email: user.email,
        nom: user.nom || user.nomEntreprise,
        photoProfil: user.photoProfil,
      },
    });
  } catch (err) {
    console.error("Erreur login :", err);
    const errors = loginErrors(err);
    return res.status(500).json({ errors });
  }
};

exports.verifyEmail = async (req, res) => {
  const { token } = req.params;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const userEmail = decoded.email;

    const user = await User.findOne({
      email: userEmail,
      emailVerificationToken: token,
    });

    if (!user) {
      return res.status(400).json({
        message: "Token invalide ou expiré.",
      });
    }

    if (user.emailVerificationExpires < Date.now()) {
      return res.status(400).json({
        message: "Le lien a expiré. Demandez un nouveau lien.",
      });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return res.status(200).json({
      message: "Email vérifié avec succès !",
      role: user.role,
    });
  } catch (error) {
    console.error("Erreur verify:", error);
    if (error.name === "TokenExpiredError") {
      return res.status(400).json({
        message: "Lien expiré. Renvoyez un nouveau lien de vérification.",
      });
    }
    return res.status(400).json({ message: "Token invalide." });
  }
};

exports.verifySmsCode = async (req, res) => {
  const { telephone, code } = req.body;

  try {
    const user = await User.findOne({ telephone });

    if (!user || user.smsCode !== code) {
      return res.status(400).json({ message: "Code incorrect." });
    }

    if (user.smsCodeExpires < Date.now()) {
      return res.status(400).json({ message: "Code expiré." });
    }

    user.isEmailVerified = true;
    user.smsCode = undefined;
    user.smsCodeExpires = undefined;
    await user.save();

    res.status(200).json({ message: "Téléphone vérifié avec succès." });
  } catch (error) {
    console.error("Erreur verifySmsCode:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.resendSmsCode = async (req, res) => {
  const { telephone } = req.body;

  try {
    const user = await User.findOne({ telephone });

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        message: "Le numéro de téléphone est déjà vérifié.",
      });
    }

    const smsCode = generateSmsCode();
    user.smsCode = smsCode;
    user.smsCodeExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendSms(telephone, `VoyageBj: Votre nouveau code est ${smsCode}`);

    res.status(200).json({ message: "Nouveau code SMS envoyé." });
  } catch (error) {
    console.error("Erreur resendSmsCode:", error);
    res.status(500).json({ message: "Erreur lors de l'envoi du code SMS." });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Erreur getProfile:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  const { nom, prenom, age, nomEntreprise, telephone } = req.body;

  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    // Mise à jour selon le rôle
    if (user.role === "client") {
      if (nom) user.nom = nom;
      if (prenom) user.prenom = prenom;
      if (age) user.age = age;
    }

    if (user.role === "compagnie") {
      if (nomEntreprise) user.nomEntreprise = nomEntreprise;
    }

    if (telephone && telephone !== user.telephone) {
      // Vérifier que le téléphone n'est pas déjà utilisé
      const existingUser = await User.findOne({ telephone });
      if (existingUser) {
        return res.status(400).json({
          message: "Ce numéro est déjà utilisé.",
        });
      }
      user.telephone = telephone;
    }

    await user.save();

    res.status(200).json({
      message: "Profil mis à jour avec succès.",
      user,
    });
  } catch (error) {
    console.error("Erreur updateProfile:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.updatePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  try {
    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        message: "Ancien et nouveau mot de passe requis.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    // Vérifier l'ancien mot de passe
    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) {
      return res.status(400).json({
        message: "Mot de passe actuel incorrect.",
      });
    }

    // Mettre à jour le mot de passe
    user.password = newPassword; // Sera hashé par le pre-save hook
    await user.save();

    res.status(200).json({ message: "Mot de passe mis à jour avec succès." });
  } catch (error) {
    console.error("Erreur updatePassword:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.forgotPassword = async (req, res) => {
  const { identifiant } = req.body;

  try {
    const user = await User.findOne({
      $or: [{ email: identifiant }, { telephone: identifiant }],
    });

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    // Réinitialisation par email
    if (user.email === identifiant) {
      const resetToken = jwt.sign({ id: user._id }, JWT_SECRET, {
        expiresIn: "1h",
      });

      user.resetPasswordToken = resetToken;
      user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      await sendMail(
        user.email,
        "Réinitialisation de votre mot de passe - VoyageBj",
        `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #007bff;">Réinitialisation de mot de passe</h2>
            <p>Bonjour ${user.nom || user.nomEntreprise},</p>
            
            <p>Vous avez demandé la réinitialisation de votre mot de passe. Cliquez sur le lien ci-dessous :</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.CLIENT_URL}/reset-password/${resetToken}" 
                 style="background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Réinitialiser mon mot de passe
              </a>
            </div>
            
            <p style="color: #666; font-size: 14px;">
              Ce lien expire dans 1 heure. Si vous n'avez pas fait cette demande, ignorez cet email.
            </p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="color: #999; font-size: 12px;">
              Cordialement,<br />
              L'équipe VoyageBj
            </p>
          </div>
        `
      );

      return res.status(200).json({
        message: "Email de réinitialisation envoyé.",
      });
    }

    // Réinitialisation par SMS
    if (user.telephone === identifiant) {
      const smsCode = generateSmsCode();
      user.smsResetCode = smsCode;
      user.smsResetCodeExpires = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();

      await sendSms(
        user.telephone,
        `VoyageBj: Code de réinitialisation ${smsCode}`
      );

      return res.status(200).json({
        message: "Code de réinitialisation envoyé par SMS.",
      });
    }
  } catch (error) {
    console.error("Erreur forgotPassword:", error);
    res.status(500).json({
      message: "Erreur lors de la réinitialisation du mot de passe.",
    });
  }
};

exports.resetPassword = async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.resetPasswordToken !== token) {
      return res.status(400).json({ message: "Token invalide ou expiré." });
    }

    if (user.resetPasswordExpires < Date.now()) {
      return res.status(400).json({ message: "Token expiré." });
    }

    user.password = newPassword; // Sera hashé par le pre-save hook
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.status(200).json({
      message: "Mot de passe réinitialisé avec succès.",
    });
  } catch (error) {
    console.error("Erreur resetPassword:", error);
    if (error.name === "TokenExpiredError") {
      return res.status(400).json({
        message: "Lien expiré. Demandez un nouveau lien.",
      });
    }
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

exports.resetPasswordWithSms = async (req, res) => {
  const { telephone, code, newPassword } = req.body;

  try {
    const user = await User.findOne({ telephone });

    if (!user || user.smsResetCode !== code) {
      return res.status(400).json({ message: "Code invalide." });
    }

    if (user.smsResetCodeExpires < Date.now()) {
      return res.status(400).json({ message: "Code expiré." });
    }

    user.password = newPassword;
    user.smsResetCode = undefined;
    user.smsResetCodeExpires = undefined;
    await user.save();

    return res.status(200).json({
      message: "Mot de passe réinitialisé avec succès.",
    });
  } catch (error) {
    console.error("Erreur resetPasswordWithSms:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};
