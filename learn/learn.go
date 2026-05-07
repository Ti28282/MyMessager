package main

import (
	"fmt"
	"net/http"
	"sync"
	"time"
)

type response struct {
	url    string
	status bool
}

func fetchUrl(url string) (response, error) {
	_, err := http.Get(url)
	if err != nil {
		return response{
			url:    url,
			status: false,
		}, err
	}

	return response{
		url:    url,
		status: true,
	}, err
}

func main() {
	urls := []string{
		"https://www.google.com",
		"https://www.mail.ru",
		"https://www.yandex.ru",
	}
	start_time := time.Now()
	wg := sync.WaitGroup{}
	ch := make(chan response, len(urls))

	for _, url := range urls {
		wg.Add(1)
		go func(url string) {
			defer wg.Done()

			fmt.Printf("Fetching %s...\n", url)

			resp, err := fetchUrl(url)
			if err != nil {
				ch <- resp
				// fmt.Printf("Error fetching %s: %v\n", url, err)
				return
			}
			fmt.Printf("Fetched %s\n", url)

			ch <- resp

		}(url)
	}

	go func() {
		wg.Wait()
		close(ch)
	}()
	for val := range ch {
		fmt.Printf("url  %s, %t\n", val.url, val.status)
	}

	fmt.Println("All requests launched!")
	fmt.Println("Program finished")
	fmt.Printf("How much time: %s\n", time.Since(start_time).String())

}
