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
    console.log(`Fetching country info for: ${countryName}`);
    try {
        const response = await fetch(
            `https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}?fullText=true`
        );

        if (!response.ok) {
            const partialResponse = await fetch(
                `https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}`
            );
            if (!partialResponse.ok) throw new Error('RestCountries request failed');
            var data = await partialResponse.json();
        } else {
            var data = await response.json();
        }

        if (!Array.isArray(data) || data.length === 0) {
            throw new Error('No country data found');
        }

        const country = data[0];

        const currencyCode = country.currencies ? Object.keys(country.currencies)[0] : 'N/A';

        const languages = country.languages ? Object.values(country.languages).join(', ') : 'N/A';

        return {
            countryName: country.name.common || 'N/A',
            capital: country.capital ? country.capital[0] : 'N/A',
            languages: languages,
            currency: currencyCode,
            flag: country.flags ? country.flags.png : null
        };

    } catch (error) {
        console.error('RestCountries error:', error.message);
        return {
            countryName: countryName,
            capital: 'N/A',
            languages: 'N/A',
            currency: 'N/A',
            flag: null
        };
    }
}

async function getExchangeRates(currency) {
    console.log(`Fetching exchange rates for: ${currency}`);
    try {
        if (!currency || currency === 'N/A') {
            console.warn('Invalid currency code provided');
            return { USD: 'N/A', KZT: 'N/A' };
        }
        const res = await fetch(
            `https://v6.exchangerate-api.com/v6/${process.env.EXCHANGE_API_KEY}/latest/${currency}`
        );
        const data = await res.json();

        if (data.result !== 'success') {
            console.error('Exchange API Error:', data['error-type'] || 'Unknown error');
            return { USD: 'N/A', KZT: 'N/A' };
        }

        return {
            USD: data.conversion_rates?.USD || 'N/A',
            KZT: data.conversion_rates?.KZT || 'N/A'
        };
    } catch (error) {
        console.error('Error fetching exchange rates:', error);
        return { USD: 'N/A', KZT: 'N/A' };
    }
}

async function getNews(countryName) {
    if (!process.env.NEWS_API_KEY) {
        console.warn('NEWS_API_KEY is missing in .env');
        return [];
    }

    console.log(`Fetching news for: ${countryName}`);
    try {
        const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(countryName)}&language=en&sortBy=publishedAt&pageSize=5&apiKey=${process.env.NEWS_API_KEY}`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.status !== 'ok') {
            console.error('News API error:', data.message);
            return [];
        }

        return data.articles.map(article => ({
            title: article.title,
            image: article.urlToImage,
            description: article.description,
            url: article.url,
            source: article.source.name
        }));
    } catch (error) {
        console.error('Error fetching news:', error);
        return [];
    }
}

module.exports = { getRandomUser, getCountryInfoByName, getExchangeRates, getNews };
