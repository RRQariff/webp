export type ActionState = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
};

export const emptyActionState: ActionState = { ok: false, message: "" };

export type PublicFormState = ActionState & { reference?: string };

export const emptyPublicFormState: PublicFormState = { ok: false, message: "" };
