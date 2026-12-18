import React, { useEffect, useState } from "react";
import { View, Text, Switch, Alert } from "react-native";
import { Page, Title, SubTitle, Card, Btn, Field, useLoader, u } from "../components/ui";
import { getSettings, updateSettings, changePassword, changePhone, deleteAccount } from "../api/account";
import { getApiErrorMessage } from "../api/errorMessage";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { colors } from "../theme/colors";

// Cada texto: [Português, English, Français]
const T: Record<string, [string, string, string]> = {
  title: ["⚙️ Configurações", "⚙️ Settings", "⚙️ Paramètres"],
  security: ["🔒 Segurança", "🔒 Security", "🔒 Sécurité"],
  changePass: ["Alterar senha", "Change password", "Changer le mot de passe"],
  currentPass: ["Senha atual", "Current password", "Mot de passe actuel"],
  newPass: ["Senha nova", "New password", "Nouveau mot de passe"],
  newPassPin: ["Senha nova (4 a 6 números)", "New password (4 to 6 digits)", "Nouveau code (4 à 6 chiffres)"],
  repeatPass: ["Repita a senha nova", "Repeat the new password", "Répétez le nouveau mot de passe"],
  saving: ["A guardar...", "Saving...", "Enregistrement..."],
  phone: ["📞 Telefone", "📞 Phone", "📞 Téléphone"],
  currentNumber: ["Número atual", "Current number", "Numéro actuel"],
  newNumber: ["Novo número", "New number", "Nouveau numéro"],
  yourPass: ["A sua senha", "Your password", "Votre mot de passe"],
  changeNumber: ["Alterar número", "Change number", "Changer le numéro"],
  notifications: ["🔔 Notificações", "🔔 Notifications", "🔔 Notifications"],
  notifyOrders: ["Novos pedidos", "New orders", "Nouvelles commandes"],
  notifyMessages: ["Mensagens", "Messages", "Messages"],
  notifyPayments: ["Pagamentos", "Payments", "Paiements"],
  notifyDeliveries: ["Entregas", "Deliveries", "Livraisons"],
  notifyEvents: ["Eventos", "Events", "Événements"],
  notifyOpportunities: ["Oportunidades", "Opportunities", "Opportunités"],
  location: ["📍 Localização", "📍 Location", "📍 Localisation"],
  whereAreYou: ["Onde você está", "Where you are", "Où vous êtes"],
  example: ["Ex: Bissau", "E.g.: Bissau", "Ex : Bissau"],
  saveLocation: ["Guardar localização", "Save location", "Enregistrer la localisation"],
  language: ["🌐 Idioma", "🌐 Language", "🌐 Langue"],
  changeLanguage: ["Mudar idioma", "Change language", "Changer de langue"],
  privacyHelp: ["🛡️ Privacidade, termos e ajuda", "🛡️ Privacy, terms and help", "🛡️ Confidentialité, conditions et aide"],
  privacy: ["Privacidade", "Privacy", "Confidentialité"],
  terms: ["Termos e condições", "Terms and conditions", "Conditions d'utilisation"],
  help: ["🆘 Ajuda", "🆘 Help", "🆘 Aide"],
  error: ["Erro", "Error", "Erreur"],
  attention: ["Atenção", "Attention", "Attention"],
  done: ["Pronto", "Done", "Terminé"],
  errSave: ["Não foi possível guardar.", "Could not save.", "Impossible d'enregistrer."],
  locSaved: ["Localização guardada.", "Location saved.", "Localisation enregistrée."],
  fillPass: [
    "Preencha a senha atual e a nova senha.",
    "Fill in the current password and the new password.",
    "Saisissez le mot de passe actuel et le nouveau.",
  ],
  passMismatch: [
    "As senhas novas não são iguais.",
    "The new passwords do not match.",
    "Les nouveaux mots de passe ne correspondent pas.",
  ],
  passChanged: ["Senha alterada.", "Password changed.", "Mot de passe modifié."],
  errPass: [
    "Não foi possível alterar a senha.",
    "Could not change the password.",
    "Impossible de changer le mot de passe.",
  ],
  fillPhone: [
    "Preencha o novo número e a senha.",
    "Fill in the new number and the password.",
    "Saisissez le nouveau numéro et le mot de passe.",
  ],
  phoneChanged: [
    "Número alterado para {n}. Na próxima vez, entre com o número novo.",
    "Number changed to {n}. Next time, log in with the new number.",
    "Numéro changé en {n}. La prochaine fois, connectez-vous avec le nouveau numéro.",
  ],
  errPhone: [
    "Não foi possível alterar o número.",
    "Could not change the number.",
    "Impossible de changer le numéro.",
  ],
  privacyText: [
    "Guardamos o seu nome, telefone, localização e as fotos e vídeos que publica, só para o funcionamento do NÔDJUNTA AGRO. O seu telefone pode aparecer a compradores e vendedores com quem negocia. Nunca partilhamos os seus dados para publicidade. Pode apagar a sua conta e os seus dados pessoais a qualquer momento, em Configurações > Apagar a minha conta. Nunca partilhe a sua senha com ninguém.",
    "We keep your name, phone, location and the photos and videos you publish, only for NÔDJUNTA AGRO to work. Your phone may be shown to the buyers and sellers you trade with. We never share your data for advertising. You can delete your account and personal data at any time, in Settings > Delete my account. Never share your password with anyone.",
    "Nous conservons votre nom, votre téléphone, votre localisation ainsi que les photos et vidéos que vous publiez, uniquement pour le fonctionnement de NÔDJUNTA AGRO. Votre téléphone peut apparaître aux acheteurs et vendeurs avec qui vous négociez. Nous ne partageons jamais vos données à des fins publicitaires. Vous pouvez supprimer votre compte et vos données personnelles à tout moment, dans Paramètres > Supprimer mon compte. Ne partagez jamais votre mot de passe.",
  ],
  termsText: [
    "Ao usar o NÔDJUNTA AGRO você aceita: publicar apenas produtos permitidos e reais; tratar com respeito compradores, vendedores e transportadores; cumprir os pedidos aceites; não usar a plataforma para fraude. Contas com denúncias confirmadas podem ser suspensas. Em caso de dúvida, fale com o suporte.",
    "By using NÔDJUNTA AGRO you agree to: publish only allowed and real products; treat buyers, sellers and transporters with respect; fulfil accepted orders; not use the platform for fraud. Accounts with confirmed reports may be suspended. If in doubt, contact support.",
    "En utilisant NÔDJUNTA AGRO vous acceptez : de publier uniquement des produits autorisés et réels ; de traiter avec respect les acheteurs, vendeurs et transporteurs ; d'honorer les commandes acceptées ; de ne pas utiliser la plateforme pour des fraudes. Les comptes avec des signalements confirmés peuvent être suspendus. En cas de doute, contactez l'assistance.",
  ],
  deleteTitle: ["🗑️ Apagar a minha conta", "🗑️ Delete my account", "🗑️ Supprimer mon compte"],
  deleteInfo: [
    "Apaga o seu nome, número, e-mail, foto, localização e mensagens, e esconde os seus produtos. Não dá para desfazer. Tem de concluir ou cancelar os pedidos e entregas em curso antes.",
    "This deletes your name, number, e-mail, photo, location and messages, and hides your products. It cannot be undone. You must finish or cancel any open orders and deliveries first.",
    "Cela supprime votre nom, numéro, e-mail, photo, localisation et messages, et masque vos produits. Impossible d'annuler. Vous devez d'abord terminer ou annuler les commandes et livraisons en cours.",
  ],
  deleteBtn: ["Apagar a minha conta", "Delete my account", "Supprimer mon compte"],
  deleteSure: ["Tem a certeza?", "Are you sure?", "Êtes-vous sûr ?"],
  deleteConfirm: [
    "A sua conta e os seus dados pessoais serão apagados para sempre.",
    "Your account and personal data will be deleted forever.",
    "Votre compte et vos données personnelles seront supprimés pour toujours.",
  ],
  cancel: ["Cancelar", "Cancel", "Annuler"],
  deleteYes: ["Apagar", "Delete", "Supprimer"],
  fillDelete: [
    "Escreva a sua senha para apagar a conta.",
    "Enter your password to delete the account.",
    "Saisissez votre mot de passe pour supprimer le compte.",
  ],
  errDelete: [
    "Não foi possível apagar a conta.",
    "Could not delete the account.",
    "Impossible de supprimer le compte.",
  ],
  deletedOk: [
    "A sua conta foi apagada.",
    "Your account was deleted.",
    "Votre compte a été supprimé.",
  ],
};

const FLAG_KEYS = [
  "notifyOrders",
  "notifyMessages",
  "notifyPayments",
  "notifyDeliveries",
  "notifyEvents",
  "notifyOpportunities",
];

export default function SettingsScreen({ navigation }: any) {
  const { language } = useLanguage();
  const { logout } = useAuth();
  const lang = String(language || "").toLowerCase();
  const idx = lang.startsWith("fr") ? 2 : lang.startsWith("en") ? 1 : 0;
  const t = (key: string) => (T[key] ? T[key][idx] : key);

  const loader = useLoader(getSettings, null as any);
  const settings: any = loader.data;

  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [location, setLocation] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [phonePassword, setPhonePassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [busy, setBusy] = useState("");
  const [showText, setShowText] = useState("");

  useEffect(() => {
    if (settings) {
      setFlags(settings.notifications ?? {});
      setLocation(settings.user?.location ?? "");
    }
  }, [loader.loading]);

  const phoneUser = settings ? settings.user.email === "" : true;

  function digits(value: string) {
    return value.replace(/\D/g, "").slice(0, 6);
  }

  async function toggleFlag(key: string, value: boolean) {
    const before = flags;
    setFlags({ ...flags, [key]: value });
    try {
      await updateSettings({ [key]: value });
    } catch (e) {
      setFlags(before);
      Alert.alert(t("error"), getApiErrorMessage(e, t("errSave")));
    }
  }

  async function saveLocation() {
    setBusy("location");
    try {
      await updateSettings({ location: location.trim() });
      Alert.alert(t("done"), t("locSaved"));
    } catch (e) {
      Alert.alert(t("error"), getApiErrorMessage(e, t("errSave")));
    } finally {
      setBusy("");
    }
  }

  async function savePassword() {
    if (!currentPassword || !newPassword) {
      Alert.alert(t("attention"), t("fillPass"));
      return;
    }
    if (newPassword !== repeatPassword) {
      Alert.alert(t("attention"), t("passMismatch"));
      return;
    }
    setBusy("password");
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setRepeatPassword("");
      Alert.alert(t("done"), t("passChanged"));
    } catch (e) {
      Alert.alert(t("error"), getApiErrorMessage(e, t("errPass")));
    } finally {
      setBusy("");
    }
  }

  async function savePhone() {
    if (!newPhone.trim() || !phonePassword) {
      Alert.alert(t("attention"), t("fillPhone"));
      return;
    }
    setBusy("phone");
    try {
      const result = await changePhone(newPhone.trim(), phonePassword);
      setNewPhone("");
      setPhonePassword("");
      Alert.alert(t("done"), t("phoneChanged").replace("{n}", String(result.phone)));
      loader.reload();
    } catch (e) {
      Alert.alert(t("error"), getApiErrorMessage(e, t("errPhone")));
    } finally {
      setBusy("");
    }
  }

  function askDelete() {
    if (!deletePassword) {
      Alert.alert(t("attention"), t("fillDelete"));
      return;
    }
    Alert.alert(t("deleteSure"), t("deleteConfirm"), [
      { text: t("cancel"), style: "cancel" },
      { text: t("deleteYes"), style: "destructive", onPress: confirmDelete },
    ]);
  }

  async function confirmDelete() {
    setBusy("delete");
    try {
      await deleteAccount(deletePassword);
      setDeletePassword("");
      Alert.alert(t("done"), t("deletedOk"));
      await logout();
    } catch (e) {
      Alert.alert(t("error"), getApiErrorMessage(e, t("errDelete")));
    } finally {
      setBusy("");
    }
  }

  return (
    <Page loader={loader}>
      <Title>{t("title")}</Title>

      <SubTitle>{t("security")}</SubTitle>
      <Card>
        <Text style={u.strong}>{t("changePass")}</Text>
        <Field
          label={t("currentPass")}
          value={currentPassword}
          onChangeText={(v) => setCurrentPassword(phoneUser ? digits(v) : v)}
          secureTextEntry
          keyboardType={phoneUser ? "number-pad" : "default"}
        />
        <Field
          label={phoneUser ? t("newPassPin") : t("newPass")}
          value={newPassword}
          onChangeText={(v) => setNewPassword(phoneUser ? digits(v) : v)}
          secureTextEntry
          keyboardType={phoneUser ? "number-pad" : "default"}
        />
        <Field
          label={t("repeatPass")}
          value={repeatPassword}
          onChangeText={(v) => setRepeatPassword(phoneUser ? digits(v) : v)}
          secureTextEntry
          keyboardType={phoneUser ? "number-pad" : "default"}
        />
        <Btn label={busy === "password" ? t("saving") : t("changePass")} onPress={savePassword} disabled={busy !== ""} />
      </Card>

      <SubTitle>{t("phone")}</SubTitle>
      <Card>
        <Text style={u.muted}>
          {t("currentNumber")}: {settings?.user?.phone || "—"}
        </Text>
        <Field label={t("newNumber")} value={newPhone} onChangeText={setNewPhone} keyboardType="phone-pad" />
        <Field
          label={t("yourPass")}
          value={phonePassword}
          onChangeText={(v) => setPhonePassword(phoneUser ? digits(v) : v)}
          secureTextEntry
          keyboardType={phoneUser ? "number-pad" : "default"}
        />
        <Btn label={busy === "phone" ? t("saving") : t("changeNumber")} onPress={savePhone} disabled={busy !== ""} />
      </Card>

      <SubTitle>{t("notifications")}</SubTitle>
      <Card>
        {FLAG_KEYS.map((key) => (
          <View key={key} style={[u.between, { paddingVertical: 6 }]}>
            <Text style={u.strong}>{t(key)}</Text>
            <Switch
              value={flags[key] !== false}
              onValueChange={(v) => toggleFlag(key, v)}
              trackColor={{ true: colors.primary, false: "#BDBDBD" }}
            />
          </View>
        ))}
      </Card>

      <SubTitle>{t("location")}</SubTitle>
      <Card>
        <Field label={t("whereAreYou")} value={location} onChangeText={setLocation} placeholder={t("example")} />
        <Btn label={busy === "location" ? t("saving") : t("saveLocation")} onPress={saveLocation} disabled={busy !== ""} />
      </Card>

      <SubTitle>{t("language")}</SubTitle>
      <Btn kind="outline" label={t("changeLanguage")} onPress={() => navigation.navigate("Language")} />

      <SubTitle>{t("privacyHelp")}</SubTitle>
      <Card>
        <View style={u.row}>
          <Btn small kind="outline" label={t("privacy")} onPress={() => setShowText(showText === "privacy" ? "" : "privacy")} />
          <Btn small kind="outline" label={t("terms")} onPress={() => setShowText(showText === "terms" ? "" : "terms")} />
          <Btn small kind="outline" label={t("help")} onPress={() => navigation.navigate("Help")} />
        </View>
        {showText === "privacy" ? <Text style={{ marginTop: 10, lineHeight: 21 }}>{t("privacyText")}</Text> : null}
        {showText === "terms" ? <Text style={{ marginTop: 10, lineHeight: 21 }}>{t("termsText")}</Text> : null}
      </Card>

      <SubTitle>{t("deleteTitle")}</SubTitle>
      <Card>
        <Text style={[u.muted, { lineHeight: 20 }]}>{t("deleteInfo")}</Text>
        <Field
          label={t("yourPass")}
          value={deletePassword}
          onChangeText={(v) => setDeletePassword(phoneUser ? digits(v) : v)}
          secureTextEntry
          keyboardType={phoneUser ? "number-pad" : "default"}
        />
        <Btn
          kind="outline"
          label={busy === "delete" ? t("saving") : t("deleteBtn")}
          onPress={askDelete}
          disabled={busy !== ""}
        />
      </Card>
    </Page>
  );
}
