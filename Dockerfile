FROM nginx:alpine

COPY index.html admin.html manifest.webmanifest /usr/share/nginx/html/
COPY src /usr/share/nginx/html/src
COPY styles /usr/share/nginx/html/styles
COPY assets /usr/share/nginx/html/assets

EXPOSE 80
