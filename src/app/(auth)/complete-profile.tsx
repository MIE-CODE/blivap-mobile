import { Button } from "@/components/button";
import { Spacer } from "@/components/spacer";
import { ThemedDatePicker } from "@/components/themed-date-picker";
import { ThemedInput } from "@/components/themed-input";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAuth } from "@/hooks/use-auth";
import { getPostAuthRoute } from "@/utils/auth-routes";
import { toE164Phone, toLocalPhone } from "@/utils/phone";
import { Formik } from "formik";
import { ScrollView } from "react-native";
import Toast from "react-native-toast-message";
import * as Yup from "yup";
import { $api } from "../../../services/api-client";
import { updateUser } from "../../../stores/auth.slice";
import { useAppDispatch, useAppSelector } from "../../../stores/hooks";
import { getErrorMessage } from "../../../utils/lib";
import { router } from "expo-router";
import { useState } from "react";

const schema = Yup.object({
  phonenumber: Yup.string().trim().min(10, "Enter a valid phone number").required(),
  dateOfBirth: Yup.string().required("Date of birth is required"),
});

export default function CompleteProfile() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { logOut } = useAuth();
  const [saving, setSaving] = useState(false);

  return (
    <ThemedView safe style={{ paddingBottom: 20 }}>
      <Spacer height={21} />
      <ThemedText type="title">Finish your profile</ThemedText>
      <Spacer height={8} />
      <ThemedText type="subtitle">
        Add your phone number and date of birth so your account is ready for
        donations.
      </ThemedText>
      <Spacer height={24} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <Formik
          initialValues={{
            phonenumber: toLocalPhone(user?.phonenumber),
            dateOfBirth: user?.dateOfBirth?.slice(0, 10) ?? "",
          }}
          enableReinitialize
          validationSchema={schema}
          onSubmit={async (values) => {
            try {
              setSaving(true);
              const payload = {
                phonenumber: toE164Phone(values.phonenumber),
                dateOfBirth: values.dateOfBirth,
              };
              const res = await $api.auth.update(payload);
              dispatch(updateUser({ ...payload, ...(res.data ?? {}) }));
              const me = await $api.auth.me().catch(() => null);
              if (me?.data) dispatch(updateUser(me.data));
              Toast.show({ type: "success", text1: "Profile updated" });
              router.replace(getPostAuthRoute(me?.data ?? { ...user!, ...payload }));
            } catch (error) {
              Toast.show({
                type: "error",
                text1: getErrorMessage(error, "Could not save your profile"),
              });
            } finally {
              setSaving(false);
            }
          }}
        >
          {({
            handleSubmit,
            handleChange,
            handleBlur,
            setFieldValue,
            values,
            errors,
            touched,
          }) => (
            <>
              <ThemedInput
                label="Phone Number"
                placeholder="08012345678"
                keyboardType="phone-pad"
                value={values.phonenumber}
                onChangeText={handleChange("phonenumber")}
                onBlur={handleBlur("phonenumber")}
                error={touched.phonenumber && errors.phonenumber}
              />
              <Spacer height={16} />
              <ThemedDatePicker
                label="Date of Birth"
                placeholder="Select date of birth"
                value={values.dateOfBirth || null}
                onChange={(iso) => setFieldValue("dateOfBirth", iso.slice(0, 10))}
                error={touched.dateOfBirth && errors.dateOfBirth}
              />
              <Spacer height={24} />
              <Button
                size="large"
                loading={saving}
                onPress={() => handleSubmit()}
              >
                Continue
              </Button>
              <Spacer height={12} />
              <Button variant="outline" size="large" onPress={() => void logOut()}>
                Log out
              </Button>
            </>
          )}
        </Formik>
      </ScrollView>
    </ThemedView>
  );
}
