# BolKhata web app: static files served by nginx on port 3000
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY apps/web /usr/share/nginx/html
EXPOSE 3000
