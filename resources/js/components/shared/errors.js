export function errorMessage(error) {
    const errors = error?.response?.data?.errors;
    if (errors) return Object.values(errors).flat()[0];
    return error?.response?.data?.message || "Koneksi gagal. Coba lagi.";
}

export function responseFieldErrors(error) {
    return error?.response?.data?.errors || {};
}
