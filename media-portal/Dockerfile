# Use a lightweight python base image
FROM python:3.12-slim

# Set working directory inside the container
WORKDIR /app

# Copy all source files into the container
COPY . .

# Expose the default server port
EXPOSE 9110

# Start the python backend server
CMD ["python", "server.py"]
