//HomePage.js//WordsHome_20261205DoGPT
const WordsHome = () => {
  const disabled = false //Для buton
  //   const { state } = useContext(ComponentContext)
  //   const theme = state.theme

  return (
    // <section className="home-slider-section">
    <section className="relative h-[300px] md:h-[500px]">
      {/* елемент слайдеру */}
      <div
        className="absolute bottom-0 left-0 h-full w-full animate-[slideHome_5s_linear_infinite_alternate]
        items-center justify-center bg-[url('/images/home/travel-the-world-monument-concept.jpg')] bg-cover bg-center bg-no-repeat text-center"
      >
        <div className="flex h-full w-full flex-col items-center justify-center px-3 text-center align-middle">
          {/* <h1 className="items-center justify-center font-serif text-3xl sm:text-4xl  lg:text-5xl font-extrabold leading-normal text-h1On"> */}
          <h1
            className="custom-outline items-center justify-center font-serif text-4xl sm:text-5xl  lg:text-6xl font-extrabold leading-normal text-h1On mb-4"
            style={{
              textShadow:
                "-2px -2px 4px rgba(0,0,0,0.8), 2px -2px 4px rgba(0,0,0,0.8), -2px 2px 4px rgba(0,0,0,0.8), 2px 2px 4px rgba(0,0,0,0.8)",
            }}
          >
            Вчіть слова щоб подорожувати
          </h1>
          <h2
            className="inline-block font-sans text-base text-h2On sm:text-lg lg:text-xl font-bold uppercase tracking-normal "
            style={{
              textShadow: [
                "-3px -3px 6px rgba(0,0,0,1)",
                "3px -3px 6px rgba(0,0,0,1)",
                "-3px 3px 6px rgba(0,0,0,1)",
                "3px 3px 6px rgba(0,0,0,1)",
                "0px 0px 8px rgba(0,0,0,1)", // додатковий шар прямо під літерою
              ].join(", "),
            }}
          >
            Подорожуючи вчити легше
          </h2>
        </div>
      </div>
      <div
        className="absolute bottom-0 left-0 h-full w-full animate-[slideHome_5s_5s_linear_infinite_alternate] items-center
        justify-center bg-[url('/images/home/young-diverse-couple-hikers-checking.jpg')] bg-cover bg-center bg-no-repeat text-center"
      >
        <div className="flex h-full flex-col items-center justify-center px-3 align-middle ">
          <h1
            className="h-auto items-center justify-center  font-sans text-4xl sm:text-5xl  lg:text-6xl font-extrabold leading-normal text-h1On mb-4"
            style={{
              textShadow:
                "-2px -2px 4px rgba(0,0,0,0.8), 2px -2px 4px rgba(0,0,0,0.8), -2px 2px 4px rgba(0,0,0,0.8), 2px 2px 4px rgba(0,0,0,0.8)",
            }}
          >
            Вчіть слова щоб спілкуватись
          </h1>
          <h2
            className="inline-block font-sans text-base sm:text-lg lg:text-xl   font-bold uppercase tracking-normal text-h2On"
            style={{
              textShadow: [
                "-3px -3px 6px rgba(0,0,0,1)",
                "3px -3px 6px rgba(0,0,0,1)",
                "-3px 3px 6px rgba(0,0,0,1)",
                "3px 3px 6px rgba(0,0,0,1)",
                "0px 0px 8px rgba(0,0,0,1)", // додатковий шар прямо під літерою
              ].join(", "),
            }}
          >
            Разом вчити приємніше
          </h2>
        </div>
      </div>
    </section>
  )
}
export default WordsHome
