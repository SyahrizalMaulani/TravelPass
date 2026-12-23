export default function FieldError({ message }) {
    if (!message) return null;

    return (
        <span role="alert" className="mt-1 block text-sm font-medium text-rose-700">
            {message}
        </span>
    );
}
