import { Toast, AttentionBox } from 'monday-ui-react-core';
import React from 'react';

function ErrorBox({ title, text }) {
  return (
    <AttentionBox
      title={title}
      text={text}
      type={AttentionBox?.types?.DANGER}
      className="monday-storybook-attention-box_box"
    />
  );
}

function ErrorToast({ errorMessage, errorMessageSetter }) {
  return (
    <Toast
      open={Boolean(errorMessage)}
      type={Toast?.types?.NEGATIVE}
      onClose={() => errorMessageSetter('')}
      className="errorDisplayToast"
    >
      {errorMessage}
    </Toast>
  );
}

function SuccessToast({ successMessage, successMessageSetter }) {
  return (
    <Toast
      open={Boolean(successMessage)}
      type={Toast?.types?.POSITIVE}
      autoHideDuration={3000}
      onClose={() => successMessageSetter('')}
      className="successDisplayToast"
    >
      {successMessage}
    </Toast>
  );
}

export { ErrorBox, ErrorToast, SuccessToast };
