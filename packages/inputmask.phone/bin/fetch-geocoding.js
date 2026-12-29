const geocodingUrl = (callingCode) =>
  `https://raw.githubusercontent.com/google/libphonenumber/master/resources/geocoding/en/${callingCode}.txt`;

function parseGeocoding(text, callingCode) {
  return text
    .split(/\r?\n/)
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const [prefix, city] = line.split("|");
      if (!new RegExp(`^${callingCode}\\d+$`).test(prefix) || !city) {
        throw new Error(`Invalid geocoding entry for +${callingCode}: ${line}`);
      }
      return { prefix: prefix.slice(callingCode.length), city };
    });
}

async function fetchGeocoding(callingCode) {
  const url = geocodingUrl(callingCode);
  let response;
  try {
    response = await fetch(url);
  } catch (error) {
    throw new Error(`Could not fetch geocoding data from ${url}`, {
      cause: error
    });
  }
  if (response.status === 404) return [];
  if (!response.ok) {
    throw new Error(`Geocoding data fetch failed (${response.status}): ${url}`);
  }
  return parseGeocoding(await response.text(), callingCode);
}

export { fetchGeocoding };
