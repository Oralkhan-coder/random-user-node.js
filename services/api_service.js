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

module.exports = { getRandomUser };
