const API_ENV = {
    API_BASE_URL:
        process.env.NEXT_PUBLIC_API_BASE_URL ||
        process.env.NEXT_PUBLIC_API_URL ||
        'https://wstore-api.v1dkos.tech',
};

export default API_ENV;