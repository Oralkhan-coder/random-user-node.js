async function getRandomUser() {
    try {
        const response = await fetch('https://randomuser.me/api/');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();

        const user = data.results[0];
        return {
            firstName: user.name.first,
            lastName: user.name.last,
            gender: user.gender,
            profilePicture: user.picture.large,
            age: user.dob.age,
            dateOfBirth: user.dob.date,
            city: user.location.city,
            country: user.location.country,
            fullAddress: `${user.location.street.number} ${user.location.street.name}`
        };
    } catch (error) {
        console.error('Error fetching random user:', error);
        throw error;
    }
}

async function getCountryInfoByName(countryName) {
    try {
        const response = await fetch(
            `http://api.countrylayer.com/v2/name/${countryName}?access_key=${process.env.COUNTRY_API_KEY}`
        );
        if (!response.ok) {
            throw new Error('CountryLayer request failed');
        }

        const data = await response.json();
        ;
        if (!Array.isArray(data) || data.length === 0) {
            throw new Error('No country data found');
        }
        const country = data[0];
        return {
            countryName: country.name || 'N/A',
            capital: country.capital || 'N/A',
            languages: country.languages?.map(l => l.name).join(", ") || "N/A",
            currency: country.currencies?.[0]?.code || "N/A",   
            flag: country.flag || null
        };

    } catch (error) {
        console.error('CountryLayer error:', error.message);
        return {
            countryName: countryName,
            capital: 'N/A',
            languages: [],
            currency: 'N/A',
            flag: null
        };
    }
}

export async function getExchangeRates(currency) {
  const res = await fetch(
    `https://v6.exchangerate-api.com/v6/${process.env.EXCHANGE_API_KEY}/latest/${currency}`
  );
  const data = await res.json();

  return {
    USD: data.conversion_rates.USD,
    KZT: data.conversion_rates.KZT
  };
}

module.exports = { getRandomUser, getCountryInfoByName, getExchangeRates };
