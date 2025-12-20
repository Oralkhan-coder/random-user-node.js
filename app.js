require('dotenv').config();
const express = require('express');
const path = require('path');

const apiService = require('./services/api_service');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.get('/', (req, res) => {
    res.render('index');
})

app.get('/user/random', async (req, res, next) => {
    try {
        const userData = await apiService.getRandomUser();

        const userCountryInfo = await apiService.getCountryInfoByName(userData.country);

        const exchangeRates = await apiService.getExchangeRates(userCountryInfo.currency);
        const currencyRates = {
            USD: exchangeRates.USD || "N/A",
            KZT: exchangeRates.KZT || "N/A"
        };
        userCountryInfo.exchangeRates = currencyRates;

        const newsData = await apiService.getNews(userData.country);

        const fullUserData = {
            ...userData,
            countryInfo: userCountryInfo,
            news: newsData
        };
        res.render('random-user', { user: fullUserData });
    } catch (error) {
        next(error);
    }
});

app.use((req, res, next) => {
    res.status(404).render('404');
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', { message: err.message });
});

app.listen(process.env.PORT || 3000, () => {
    console.log(`Server started at http://localhost:${process.env.PORT || 3000}`);
})