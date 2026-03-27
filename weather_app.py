import requests
import os

def get_weather(city_name, api_key):
    """
    Fetches and displays weather information for a given city.
    """
    base_url = "http://api.openweathermap.org/data/2.5/weather?"
    complete_url = f"{base_url}q={city_name}&appid={api_key}&units=metric"

    try:
        response = requests.get(complete_url)
        response.raise_for_status()  # Raise an HTTPError for bad responses (4xx or 5xx)
        weather_data = response.json()

        if weather_data["cod"] != "404":
            main = weather_data["main"]
            weather = weather_data["weather"][0]

            temperature = main["temp"]
            pressure = main["pressure"]
            humidity = main["humidity"]
            weather_description = weather["description"]

            print(f"Weather in {city_name}:")
            print(f"  Temperature: {temperature}°C")
            print(f"  Humidity: {humidity}%")
            print(f"  Pressure: {pressure} hPa")
            print(f"  Description: {weather_description.capitalize()}")
        else:
            print(f"City '{city_name}' not found.")
    except requests.exceptions.HTTPError as e:
        if e.response.status_code == 401:
            print("Error: Invalid API Key. Please check your OpenWeatherMap API key.")
        else:
            print(f"HTTP error occurred: {e}")
    except requests.exceptions.ConnectionError:
        print("Error: Could not connect to the OpenWeatherMap API. Check your internet connection.")
    except requests.exceptions.Timeout:
        print("Error: The request to OpenWeatherMap API timed out.")
    except requests.exceptions.RequestException as e:
        print(f"An error occurred: {e}")
    except KeyError:
        print("Error: Unexpected data format from OpenWeatherMap API.")

if __name__ == "__main__":
    # Get API key from environment variable for security
    OPENWEATHER_API_KEY = os.environ.get("OPENWEATHER_API_KEY")

    if not OPENWEATHER_API_KEY:
        print("Error: OPENWEATHER_API_KEY environment variable not set.")
        print("Please get an API key from https://openweathermap.org/api")
        print("Set it using: export OPENWEATHER_API_KEY='your_api_key_here' (Linux/macOS)")
        print("Or for Windows PowerShell: $env:OPENWEATHER_API_KEY='your_api_key_here'")
    else:
        city = input("Enter city name: ")
        if city:
            get_weather(city, OPENWEATHER_API_KEY)
        else:
            print("City name cannot be empty.")
