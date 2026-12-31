// catch قد يستقبل أي قيمة، لذلك نتأكد أنها Error قبل قراءة رسالتها
export function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}
