programa {
    funcao real calcular_area_circulo(real raio) {
        real pi = 3.14159
        real area = pi * raio * raio
        retorne area
    }
    
    funcao inicio() {
        real raio, area
        
        escreva("=== CÁLCULO DA ÁREA DO CÍRCULO ===\n")
        escreva("Digite o raio: ")
        leia(raio)
        
        area = calcular_area_circulo(raio)
        
        escreva("\nRaio: ", raio, " metros")
        escreva("\nÁrea: ", area, " m²")
    }
}