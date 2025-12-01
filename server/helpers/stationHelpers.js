export function getDayNameLocal(dateStr, timeZone = "America/New_York") {
  // Construct a formatter with the correct timezone
  const formatter = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    timeZone,
  });

  // Parse the date string as if it's already in the local timezone
  const [year, month, day] = dateStr.split("-").map(Number);

  // using only local values;  not Date.UTC
  const fakeLocalDate = new Date(year, month - 1, day, 12);

  const dayName = formatter.format(fakeLocalDate);

  // console.log("📥 Input dateStr:", dateStr);
  // console.log("🕛 Local constructed date:", fakeLocalDate.toString());
  // console.log("📆 Weekday in", timeZone + ":", dayName);

  return dayName;
}
