import winston from 'winston';

const enumerateErrorFormat = winston.format((info) => {
    if (info instanceof Error) {
        return { ...info, message: info.message, stack: info.stack };
    }
    return info;
});

export const logger = winston.createLogger({
    level: process.env.APP_ENV === 'development' ? 'debug' : 'info',
    format: winston.format.combine(
        enumerateErrorFormat(),
        process.env.APP_ENV === 'development' ? winston.format.colorize() : winston.format.uncolorize(),
        winston.format.splat(),
        winston.format.printf(({ level, message }) => `${level}: ${message}`)
    ),
    transports: [
        new winston.transports.Console({ stderrLevels: ['error'] }),
        new winston.transports.File({ 
            filename: 'src/logs/error-log.log', 
            level: 'error', 
            format: winston.format.combine(winston.format.timestamp(), winston.format.json()) 
        }),
        new winston.transports.File({ 
            filename: 'src/logs/combined-log.log', 
            level: 'info', 
            format: winston.format.combine(winston.format.timestamp(), winston.format.json()) 
        }),
    ],
});
