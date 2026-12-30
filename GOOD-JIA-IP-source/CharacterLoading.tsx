export default function CharacterLoading({
  percent = 0,
}: {
  percent?: number;
}) {
  return (
    <span
      role="status"
      style={{
        position: "absolute",
        bottom: "1%",
        left: "50%",
        fontSize: "12px",
        transform: "translate(-50%,-50%)",
        whiteSpace: "nowrap",
      }}
    >
      IP　/　{percent}%
    </span>
  );
}
