declare namespace NodeJS {
    interface ProcessEnv {
      APP_NAME: string;
      API_KEY: string;
      DATABASE_URL: string;
      JWT_SECRET: string;
      BASE_URL: string;
      BASE_URL_WITHOUT_API: string;
      PORT_BASE_URL: string;
      S3_BUCKET_ROOT: string;
      S3_BUCKET_SECRET: string;
      S3_BUCKET_REGION: string;
      S3_BUCKET_NAME: string;
      S3_BUCKET_KEY: string;
      KEY: string;
      IV: string;
      ADMIN_KEY: string;
      ADMIN_IV: string;
      EMAIL_ID: string;
      EMAIL_PASSWORD: string;
      API_PASSWORD: string;
      ADMIN_URL: string;
      PORT: string;
      WHATSAPP_API_KEY: string;
      ACCOUNT_SID: string;
      AUTH_TOKEN: string;
      FROM_NUMBER: string;
    }
  }
  