import React, {useState, useEffect} from "react";
import './QuizList'

export const QuizDetail = ({ quiz, onVolver }) => {

    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [inGame, setInGame] =  useState(false);
    const [score, setScore] = useState(0);
    const [quizEnded, setQuizEnded] = useState(false);
    const [showMessage, setShowMessage] = useState(false);

    // Estado para el tiempo por pregunta
    const [timeLeft, setTimeLeft] = useState(10); // Tiempo restante para la pregunta actual
    const [timeOut, setTimeOut] = useState(10); // Tiempo límite por pregunta (10 segundos)
    const [timeExpired, setTimeExpired] = useState(false); // Indica si se acabó el tiempo

    const preguntas = quiz.preguntas;
    const currentQuizItem = preguntas[currentQuestion];
    
    // Efecto para manejar el temporizador de cada pregunta
    useEffect(() => {
        let timer;
        
        if (inGame && !quizEnded && !timeExpired) {
            timer = setInterval(() => {
                setTimeLeft(prevTime => {
                    if (prevTime <= 1) {
                        // Se acabó el tiempo para esta pregunta
                        clearInterval(timer);
                        setTimeExpired(true);
                        
                        // Automáticamente pasar a la siguiente pregunta o terminar el quiz
                        setTimeout(() => {
                            if (currentQuestion + 1 < preguntas.length) {
                                // Pasar a la siguiente pregunta
                                setCurrentQuestion(currentQuestion + 1);
                                setTimeLeft(timeOut); // Reiniciar el tiempo
                                setTimeExpired(false);
                            } else {
                                // Terminar el quiz
                                setQuizEnded(true);
                            }
                        }, 1000);
                        
                        return 0;
                    }
                    return prevTime - 1;
                });
            }, 1000);
        }

        // Limpiar el intervalo cuando el componente se desmonta o cuando cambia la pregunta
        return () => {
            if (timer) {
                clearInterval(timer);
            }
        };
    }, [inGame, currentQuestion, quizEnded, timeExpired, preguntas.length, timeOut]);

    const handleStartGame = () => {
        setInGame(true);
        setCurrentQuestion(0);
        setScore(0);
        setQuizEnded(false);
        setTimeLeft(timeOut); // Iniciar con el tiempo completo
        setTimeExpired(false);
    };

    const handleAnswer = (selectedIndex) => {
        // Solo procesar respuesta si hay tiempo y no ha expirado
        if (timeExpired) return;
        
        const isCorrect = selectedIndex === currentQuizItem.respuestaCorrecta;
        
        if (isCorrect) {
            setScore(score + 1);
            setShowMessage(true);
            setTimeout(() => setShowMessage(false), 1000);
        }

        // Avanzar a la siguiente pregunta después de responder
        setTimeout(() => {
            if (currentQuestion + 1 < preguntas.length) {
                setCurrentQuestion(currentQuestion + 1);
                setTimeLeft(timeOut); // Reiniciar el tiempo para la nueva pregunta
                setTimeExpired(false);
            } else {
                setQuizEnded(true);
            }
        }, isCorrect ? 1000 : 0);
    };

    // Función para obtener el color de la barra de progreso según el tiempo restante
    const getTimerColor = () => {
        const percentage = (timeLeft / timeOut) * 100;
        if (percentage > 60) return '#4CAF50'; // Verde
        if (percentage > 30) return '#FFC107'; // Amarillo
        return '#F44336'; // Rojo
    };

    // Función para formatear el tiempo (añadir cero si es menor a 10)
    const formatTime = (seconds) => {
        return seconds < 10 ? `0${seconds}` : seconds;
    };

    //ESTRUCTURA PARA CUANDO EL JUEGO ESTE ACTIVO
    if(inGame && !quizEnded){
        return (
            <div className="quiz-detail-container">
                {showMessage && (
                    <div style={{
                        position: 'fixed',
                        top: '20px',
                        right: '20px',
                        background: '#00f1ad',
                        color: '#00392b',
                        padding: '15px 25px',
                        borderRadius: '10px',
                        fontWeight: 'bold',
                        animation: 'fadeIn 0.3s ease-in',
                        zIndex: 1000
                    }}>
                        ¡Correcto! ✓
                    </div>
                )}
                
                {/* Timer mejorado para mostrar por pregunta */}
                <div className="timer-container" style={{ marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ margin: 0 }}>Tiempo restante: {formatTime(timeLeft)}s</h2>
                        <div style={{ 
                            width: '100px', 
                            height: '10px', 
                            background: '#333',
                            borderRadius: '5px',
                            marginLeft: '15px'
                        }}>
                            <div style={{
                                width: `${(timeLeft / timeOut) * 100}%`,
                                height: '100%',
                                background: getTimerColor(),
                                borderRadius: '5px',
                                transition: 'width 1s linear, background 0.3s ease'
                            }} />
                        </div>
                    </div>
                    
                    {timeExpired && (
                        <p className="timeout-message" style={{ 
                            color: '#F44336', 
                            fontWeight: 'bold',
                            marginTop: '10px',
                            animation: 'pulse 1s infinite'
                        }}>
                            ⏰ ¡Tiempo agotado! Pasando a la siguiente pregunta...
                        </p>
                    )}
                </div>
                
                <div className="detail-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                        <span className="badge">Pregunta {currentQuestion + 1} de {preguntas.length}</span>
                        <span className="badge" style={{ background: 'var(--accent-color)', color: '#1e1e1e' }}>Puntos: {score}</span>
                    </div>
                    
                    <h2 style={{ marginBottom: '30px' }}>{currentQuizItem.enunciado}</h2>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {currentQuizItem.opciones.map((opcion, index) => (
                            <button 
                                key={index} 
                                className="btn-play"
                                onClick={() => handleAnswer(index)}
                                disabled={timeExpired} // Deshabilitar botones si el tiempo expiró
                                style={{ 
                                    opacity: timeExpired ? 0.5 : 1,
                                    cursor: timeExpired ? 'not-allowed' : 'pointer'
                                }}
                            >
                                {opcion}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        )
    }

    //ESTRUCTURA PARA CUANDO EL JUEGO TERMINA
    if(quizEnded){
        const percentage = (score / preguntas.length) * 100;
        const getMessage = () => {
            if (percentage === 100) return "¡Perfecto! 🎉";
            if (percentage >= 70) return "¡Muy bien! 👏";
            if (percentage >= 50) return "¡Buen intento! 👍";
            return "Sigue practicando 💪";
        };

        return (
            <div className="quiz-detail-container">
                <div className="detail-card" style={{ textAlign: 'center' }}>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>{getMessage()}</h1>
                    <h2 style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>Quiz Completado</h2>
                    <div style={{ 
                        background: 'var(--bg-main)', 
                        padding: '30px', 
                        borderRadius: '15px',
                        marginBottom: '30px'
                    }}>
                        <p style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--accent-color)', margin: '0' }}>
                            {score}/{preguntas.length}
                        </p>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '10px' }}>Respuestas correctas</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
                        <button className="btn-play" onClick={handleStartGame}>Jugar de Nuevo</button>
                        <button className="btn-play" onClick={() => setInGame(false)}>Ver Detalles</button>
                        <button className="btn-black" onClick={onVolver}>Volver</button>
                    </div>
                </div>
            </div>
        )
    }

    return (

        <div className="quiz-detail-container">
            <button className="btn-black" onClick={onVolver}>
                Volver
            </button>

            <div className="detail-card">
                <span className={`badge ${quiz.dificultad.toLowerCase()}`}>
                    {quiz.dificultad}
                </span>
                <h1 className="quiz-tittle">
                    {quiz.titulo}
                </h1>
                <p>
                    ⏱️ Tiempo por pregunta: {timeOut} segundos
                </p>
                <p>
                    Preguntas del quiz:
                </p>
            </div>

            <div className="preguntas-preview">
                <ul>
                    {quiz.preguntas.map(pregunta => (
                        <li key={pregunta.id}>
                            <p>{pregunta.enunciado}</p>
                            <ul>
                                {pregunta.opciones.map((opcion, index) => (
                                    <li key={index}>{opcion}</li>
                                ))}
                            </ul>
                        </li>
                        ))}
                </ul>
            </div>

            <button className="btn-play" onClick={handleStartGame}>
                Iniciar Quiz
            </button>
        </div>
    )
}