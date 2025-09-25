// Padrões Regex
const patterns = {
    nomeCompleto: /^[A-Za-zÀ-ÿ\s]{5,}(?:\s+[A-Za-zÀ-ÿ\s]{2,})+$/,
    cpf: /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
    rg: /^(\d{2}\.\d{3}\.\d{3}-[\dA-Z])|(\d{1,2}\.\d{3}\.\d{3})$/,
    dataNascimento: /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/,
    email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    telefone: /^\(\d{2}\)\s\d{4,5}-\d{4}$/,
    cep: /^\d{5}-\d{3}$/,
    numeroCasa: /^[0-9A-Za-z\s\-.,]+$/,
    senhaForte: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{10,}$/,
    placaVeiculo: /^[A-Z]{3}-\d{4}$|^[A-Z]{3}\d[A-Z]\d{2}$/,
    pisPasep: /^\d{3}\.\d{5}\.\d{2}-\d{1}$/,
    cnh: /^\d{11}$/,
    responsavelLegal: /^[A-Za-zÀ-ÿ\s]{5,}(?:\s+[A-Za-zÀ-ÿ\s]{2,})+$/
};

// Validação de CPF com dígitos verificadores
function validarCPF(cpf) {
    cpf = cpf.replace(/\D/g, '');
    
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
        return false;
    }
    
    let soma = 0;
    for (let i = 0; i < 9; i++) {
        soma += parseInt(cpf.charAt(i)) * (10 - i);
    }
    
    let resto = soma % 11;
    let digito1 = resto < 2 ? 0 : 11 - resto;
    
    if (digito1 !== parseInt(cpf.charAt(9))) {
        return false;
    }
    
    soma = 0;
    for (let i = 0; i < 10; i++) {
        soma += parseInt(cpf.charAt(i)) * (11 - i);
    }
    
    resto = soma % 11;
    let digito2 = resto < 2 ? 0 : 11 - resto;
    
    return digito2 === parseInt(cpf.charAt(10));
}

// Validação de PIS/PASEP
function validarPIS(pis) {
    pis = pis.replace(/\D/g, '');
    
    if (pis.length !== 11 || /^(\d)\1{10}$/.test(pis)) {
        return false;
    }
    
    const multiplicadores = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let soma = 0;
    
    for (let i = 0; i < 10; i++) {
        soma += parseInt(pis.charAt(i)) * multiplicadores[i];
    }
    
    let resto = soma % 11;
    let digitoCalculado = resto < 2 ? 0 : 11 - resto;
    
    return digitoCalculado === parseInt(pis.charAt(10));
}

// Validação de data e cálculo de idade
function validarDataNascimento(data) {
    if (!patterns.dataNascimento.test(data)) {
        return false;
    }
    
    const partes = data.split('/');
    const dia = parseInt(partes[0]);
    const mes = parseInt(partes[1]) - 1;
    const ano = parseInt(partes[2]);
    
    const dataNasc = new Date(ano, mes, dia);
    const hoje = new Date();
    
    if (dataNasc.getDate() !== dia || dataNasc.getMonth() !== mes || dataNasc.getFullYear() !== ano) {
        return false;
    }
    
    let idade = hoje.getFullYear() - ano;
    const mesAtual = hoje.getMonth();
    const diaAtual = hoje.getDate();
    
    if (mesAtual < mes || (mesAtual === mes && diaAtual < dia)) {
        idade--;
    }
    
    return idade >= 16;
}

// Calcular idade a partir da data de nascimento
function calcularIdade(dataNascimento) {
    const partes = dataNascimento.split('/');
    const dia = parseInt(partes[0]);
    const mes = parseInt(partes[1]) - 1;
    const ano = parseInt(partes[2]);
    
    const dataNasc = new Date(ano, mes, dia);
    const hoje = new Date();
    
    let idade = hoje.getFullYear() - ano;
    const mesAtual = hoje.getMonth();
    const diaAtual = hoje.getDate();
    
    if (mesAtual < mes || (mesAtual === mes && diaAtual < dia)) {
        idade--;
    }
    
    return idade;
}

// Verificar se é menor de 18 anos
function ehMenorDeIdade(dataNascimento) {
    if (!dataNascimento || !patterns.dataNascimento.test(dataNascimento)) {
        return false;
    }
    
    const idade = calcularIdade(dataNascimento);
    return idade < 18;
}

// Elementos do DOM
const form = document.getElementById('validationForm');
const submitBtn = document.getElementById('submitBtn');

// Campos condicionais
const possuiVeiculoCheckbox = document.getElementById('possuiVeiculo');
const cnhFields = document.getElementById('cnhFields');
const responsavelFields = document.getElementById('responsavelFields');

// Estado de validação dos campos
const fieldStatus = {
    nomeCompleto: false,
    cpf: false,
    rg: false,
    dataNascimento: false,
    email: false,
    telefone: false,
    whatsapp: true, // Opcional
    cep: false,
    numeroCasa: false,
    senha: false,
    confirmacaoSenha: false,
    placaVeiculo: true, // Opcional
    pisPasep: true, // Opcional
    cnh: true, // Inicialmente opcional
    categoriaCnh: true, // Inicialmente opcional
    responsavelLegal: true // Inicialmente opcional
};

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    // Configurar eventos para campos condicionais
    possuiVeiculoCheckbox.addEventListener('change', atualizarCamposCondicionais);
    
    // Configurar validação em tempo real para cada campo
    configurarValidacaoEmTempoReal();
    
    // Configurar evento de submit do formulário
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        if (validarFormularioCompleto()) {
            alert('Formulário enviado com sucesso!');
            form.reset();
            resetarValidacoes();
        } else {
            alert('Por favor, corrija os erros antes de enviar o formulário.');
        }
    });
});

// Configurar validação em tempo real para todos os campos
function configurarValidacaoEmTempoReal() {
    // Nome Completo
    document.getElementById('nomeCompleto').addEventListener('blur', function() {
        validarCampo('nomeCompleto', patterns.nomeCompleto);
    });
    
    // CPF
    document.getElementById('cpf').addEventListener('blur', function() {
        validarCampo('cpf', patterns.cpf, function(valor) {
            return { valido: validarCPF(valor), mensagem: 'CPF inválido' };
        });
    });
    
    // RG
    document.getElementById('rg').addEventListener('blur', function() {
        validarCampo('rg', patterns.rg);
    });
    
    // Data de Nascimento
    document.getElementById('dataNascimento').addEventListener('input', function() {
        setTimeout(() => {
            if (this.value.trim().length === 10) {
                atualizarCamposCondicionais();
            }
        }, 100);
    });
    
    document.getElementById('dataNascimento').addEventListener('blur', function() {
        validarCampo('dataNascimento', patterns.dataNascimento, function(valor) {
            return { valido: validarDataNascimento(valor), mensagem: 'Data inválida ou idade menor que 16 anos' };
        });
        atualizarCamposCondicionais();
    });
    
    // Email
    document.getElementById('email').addEventListener('blur', function() {
        validarCampo('email', patterns.email);
    });
    
    // Telefone
    document.getElementById('telefone').addEventListener('blur', function() {
        validarCampo('telefone', patterns.telefone);
        validarWhatsAppDiferente();
    });
    
    // WhatsApp
    document.getElementById('whatsapp').addEventListener('blur', function() {
        if (this.value.trim()) {
            validarCampo('whatsapp', patterns.telefone);
            validarWhatsAppDiferente();
        } else {
            fieldStatus.whatsapp = true;
            this.classList.remove('invalid', 'warning');
            document.getElementById('whatsappError').style.display = 'none';
            document.getElementById('whatsappWarning').style.display = 'none';
            document.getElementById('whatsappSuccess').style.display = 'none';
            document.getElementById('whatsappProgress').style.width = '0%';
        }
    });
    
    // CEP
    document.getElementById('cep').addEventListener('blur', function() {
        validarCampo('cep', patterns.cep);
    });
    
    // Número da Casa
    document.getElementById('numeroCasa').addEventListener('blur', function() {
        validarCampo('numeroCasa', patterns.numeroCasa);
    });
    
    // Senha
    document.getElementById('senha').addEventListener('input', function() {
        atualizarForcaSenha(this.value);
    });
    
    document.getElementById('senha').addEventListener('blur', function() {
        validarCampo('senha', patterns.senhaForte);
        validarConfirmacaoSenha();
    });
    
    // Confirmação de Senha
    document.getElementById('confirmacaoSenha').addEventListener('blur', validarConfirmacaoSenha);
    
    // Placa de Veículo
    document.getElementById('placaVeiculo').addEventListener('blur', function() {
        if (this.value.trim()) {
            validarCampo('placaVeiculo', patterns.placaVeiculo);
        } else {
            fieldStatus.placaVeiculo = true;
            this.classList.remove('invalid');
            document.getElementById('placaVeiculoError').style.display = 'none';
            document.getElementById('placaVeiculoSuccess').style.display = 'none';
            document.getElementById('placaVeiculoProgress').style.width = '0%';
        }
    });
    
    // PIS/PASEP
    document.getElementById('pisPasep').addEventListener('blur', function() {
        if (this.value.trim()) {
            validarCampo('pisPasep', patterns.pisPasep, function(valor) {
                return { 
                    valido: validarPIS(valor), 
                    mensagem: 'PIS/PASEP inválido. Use: 120.41569.76-3' 
                };
            });
        } else {
            fieldStatus.pisPasep = true;
            this.classList.remove('invalid');
            document.getElementById('pisPasepError').style.display = 'none';
            document.getElementById('pisPasepSuccess').style.display = 'none';
            document.getElementById('pisPasepProgress').style.width = '0%';
        }
    });
    
    // CNH
    document.getElementById('cnh').addEventListener('blur', function() {
        if (possuiVeiculoCheckbox.checked) {
            validarCampo('cnh', patterns.cnh);
        }
    });
    
    // Categoria CNH
    document.getElementById('categoriaCnh').addEventListener('change', function() {
        if (possuiVeiculoCheckbox.checked) {
            const errorElement = document.getElementById('categoriaCnhError');
            const successElement = document.getElementById('categoriaCnhSuccess');
            const progressElement = document.getElementById('categoriaCnhProgress');
            
            this.classList.remove('valid', 'invalid');
            errorElement.style.display = 'none';
            successElement.style.display = 'none';
            progressElement.style.width = '0%';
            
            if (this.value === '') {
                this.classList.add('invalid');
                errorElement.textContent = 'Selecione uma categoria';
                errorElement.style.display = 'block';
                fieldStatus.categoriaCnh = false;
            } else {
                this.classList.add('valid');
                successElement.style.display = 'block';
                progressElement.style.width = '100%';
                fieldStatus.categoriaCnh = true;
            }
            
            verificarFormulario();
        }
    });
    
    // Responsável Legal
    document.getElementById('responsavelLegal').addEventListener('blur', function() {
        if (deveExibirResponsavelLegal()) {
            validarCampo('responsavelLegal', patterns.responsavelLegal);
        } else {
            const valor = this.value.trim();
            if (valor === '' || patterns.responsavelLegal.test(valor)) {
                this.classList.remove('invalid');
                this.classList.add('valid');
                document.getElementById('responsavelLegalError').style.display = 'none';
                document.getElementById('responsavelLegalSuccess').style.display = 'block';
                document.getElementById('responsavelLegalProgress').style.width = '100%';
                fieldStatus.responsavelLegal = true;
            } else {
                validarCampo('responsavelLegal', patterns.responsavelLegal);
            }
        }
    });
}

// Máscaras de entrada
function aplicarMascara(campo, pattern, mascara) {
    campo.addEventListener('input', function(e) {
        let valor = e.target.value.replace(/\D/g, '');
        let valorFormatado = '';
        
        if (mascara === 'cpf') {
            if (valor.length <= 3) {
                valorFormatado = valor;
            } else if (valor.length <= 6) {
                valorFormatado = valor.substring(0, 3) + '.' + valor.substring(3);
            } else if (valor.length <= 9) {
                valorFormatado = valor.substring(0, 3) + '.' + valor.substring(3, 6) + '.' + valor.substring(6);
            } else {
                valorFormatado = valor.substring(0, 3) + '.' + valor.substring(3, 6) + '.' + valor.substring(6, 9) + '-' + valor.substring(9, 11);
            }
        } else if (mascara === 'telefone') {
            if (valor.length === 0) {
                valorFormatado = '';
            } else if (valor.length <= 2) {
                valorFormatado = '(' + valor;
            } else if (valor.length <= 6) {
                valorFormatado = '(' + valor.substring(0, 2) + ') ' + valor.substring(2);
            } else if (valor.length <= 10) {
                valorFormatado = '(' + valor.substring(0, 2) + ') ' + valor.substring(2, 6) + '-' + valor.substring(6);
            } else {
                valorFormatado = '(' + valor.substring(0, 2) + ') ' + valor.substring(2, 7) + '-' + valor.substring(7, 11);
            }
        } else if (mascara === 'data') {
            if (valor.length <= 2) {
                valorFormatado = valor;
            } else if (valor.length <= 4) {
                valorFormatado = valor.substring(0, 2) + '/' + valor.substring(2);
            } else {
                valorFormatado = valor.substring(0, 2) + '/' + valor.substring(2, 4) + '/' + valor.substring(4, 8);
            }
        } else if (mascara === 'cep') {
            if (valor.length <= 5) {
                valorFormatado = valor;
            } else {
                valorFormatado = valor.substring(0, 5) + '-' + valor.substring(5, 8);
            }
        } else if (mascara === 'rg') {
            if (valor.length <= 2) {
                valorFormatado = valor;
            } else if (valor.length <= 5) {
                valorFormatado = valor.substring(0, 2) + '.' + valor.substring(2);
            } else if (valor.length <= 8) {
                valorFormatado = valor.substring(0, 2) + '.' + valor.substring(2, 5) + '.' + valor.substring(5);
            } else {
                valorFormatado = valor.substring(0, 2) + '.' + valor.substring(2, 5) + '.' + valor.substring(5, 8) + '-' + valor.substring(8, 9);
            }
        } else if (mascara === 'pis') {
            if (valor.length <= 3) {
                valorFormatado = valor;
            } else if (valor.length <= 8) {
                valorFormatado = valor.substring(0, 3) + '.' + valor.substring(3);
            } else if (valor.length <= 10) {
                valorFormatado = valor.substring(0, 3) + '.' + valor.substring(3, 8) + '.' + valor.substring(8);
            } else {
                valorFormatado = valor.substring(0, 3) + '.' + valor.substring(3, 8) + '.' + valor.substring(8, 10) + '-' + valor.substring(10, 11);
            }
        }
        
        campo.value = valorFormatado;
    });
}

// Aplicar máscaras aos campos
aplicarMascara(document.getElementById('cpf'), patterns.cpf, 'cpf');
aplicarMascara(document.getElementById('telefone'), patterns.telefone, 'telefone');
aplicarMascara(document.getElementById('whatsapp'), patterns.telefone, 'telefone');
aplicarMascara(document.getElementById('dataNascimento'), patterns.dataNascimento, 'data');
aplicarMascara(document.getElementById('cep'), patterns.cep, 'cep');
aplicarMascara(document.getElementById('rg'), patterns.rg, 'rg');
aplicarMascara(document.getElementById('pisPasep'), patterns.pisPasep, 'pis');

// Validação de força da senha
function validarForcaSenha(senha) {
    let forca = 0;
    
    if (senha.length >= 10) forca++;
    if (/[a-z]/.test(senha)) forca++;
    if (/[A-Z]/.test(senha)) forca++;
    if (/\d/.test(senha)) forca++;
    if (/[@$!%*?&]/.test(senha)) forca++;
    
    return forca;
}

// Atualizar indicador visual de força da senha
function atualizarForcaSenha(senha) {
    const barra = document.getElementById('passwordStrengthBar');
    const forca = validarForcaSenha(senha);
    
    barra.className = 'password-strength-bar';
    
    if (senha.length === 0) {
        barra.style.width = '0%';
    } else if (forca <= 2) {
        barra.classList.add('password-strength-weak');
    } else if (forca <= 4) {
        barra.classList.add('password-strength-medium');
    } else {
        barra.classList.add('password-strength-strong');
    }
}

// Função para validar um campo
function validarCampo(campoId, pattern, validacaoEspecial = null) {
    const campo = document.getElementById(campoId);
    const valor = campo.value.trim();
    const errorElement = document.getElementById(campoId + 'Error');
    const successElement = document.getElementById(campoId + 'Success');
    const progressElement = document.getElementById(campoId + 'Progress');
    
    // Limpar feedback anterior
    campo.classList.remove('valid', 'invalid', 'warning');
    errorElement.style.display = 'none';
    successElement.style.display = 'none';
    progressElement.style.width = '0%';
    
    // Se o campo estiver vazio
    if (valor === '') {
        campo.classList.add('invalid');
        errorElement.textContent = 'Este campo é obrigatório';
        errorElement.style.display = 'block';
        fieldStatus[campoId] = false;
        verificarFormulario();
        return false;
    }
    
    // Validar com regex
    if (!pattern.test(valor)) {
        campo.classList.add('invalid');
        errorElement.textContent = getMensagemErro(campoId);
        errorElement.style.display = 'block';
        fieldStatus[campoId] = false;
        verificarFormulario();
        return false;
    }
    
    // Validações especiais
    if (validacaoEspecial) {
        const resultado = validacaoEspecial(valor);
        if (!resultado.valido) {
            campo.classList.add('invalid');
            errorElement.textContent = resultado.mensagem || getMensagemErro(campoId);
            errorElement.style.display = 'block';
            fieldStatus[campoId] = false;
            verificarFormulario();
            return false;
        }
    }
    
    // Validações condicionais
    if (campoId === 'whatsapp' && valor === document.getElementById('telefone').value.trim()) {
        campo.classList.add('warning');
        document.getElementById('whatsappWarning').style.display = 'block';
        fieldStatus[campoId] = true;
    } else {
        campo.classList.add('valid');
        successElement.style.display = 'block';
        fieldStatus[campoId] = true;
    }
    
    progressElement.style.width = '100%';
    verificarFormulario();
    return true;
}

// Validar confirmação de senha
function validarConfirmacaoSenha() {
    const campo = document.getElementById('confirmacaoSenha');
    const senha = document.getElementById('senha').value.trim();
    const confirmacao = campo.value.trim();
    const errorElement = document.getElementById('confirmacaoSenhaError');
    const successElement = document.getElementById('confirmacaoSenhaSuccess');
    const progressElement = document.getElementById('confirmacaoSenhaProgress');
    
    campo.classList.remove('valid', 'invalid');
    errorElement.style.display = 'none';
    successElement.style.display = 'none';
    progressElement.style.width = '0%';
    
    if (confirmacao === '') {
        campo.classList.add('invalid');
        errorElement.textContent = 'Este campo é obrigatório';
        errorElement.style.display = 'block';
        fieldStatus.confirmacaoSenha = false;
    } else if (confirmacao !== senha) {
        campo.classList.add('invalid');
        errorElement.textContent = 'As senhas não coincidem';
        errorElement.style.display = 'block';
        fieldStatus.confirmacaoSenha = false;
    } else {
        campo.classList.add('valid');
        successElement.style.display = 'block';
        progressElement.style.width = '100%';
        fieldStatus.confirmacaoSenha = true;
    }
    
    verificarFormulario();
}

// Validar se WhatsApp é diferente do telefone
function validarWhatsAppDiferente() {
    const telefone = document.getElementById('telefone').value.trim();
    const whatsapp = document.getElementById('whatsapp').value.trim();
    const whatsappField = document.getElementById('whatsapp');
    const warningElement = document.getElementById('whatsappWarning');
    
    if (whatsapp && telefone && whatsapp === telefone) {
        whatsappField.classList.add('warning');
        warningElement.style.display = 'block';
    } else {
        whatsappField.classList.remove('warning');
        warningElement.style.display = 'none';
    }
}

// Verificar se deve exibir e tornar obrigatório o campo de responsável
function deveExibirResponsavelLegal() {
    const dataNascimento = document.getElementById('dataNascimento').value.trim();
    return ehMenorDeIdade(dataNascimento);
}

// Atualizar campos condicionais
function atualizarCamposCondicionais() {
    // Campos de veículo
    if (possuiVeiculoCheckbox.checked) {
        cnhFields.classList.add('show');
        fieldStatus.cnh = false;
        fieldStatus.categoriaCnh = false;
    } else {
        cnhFields.classList.remove('show');
        fieldStatus.cnh = true;
        fieldStatus.categoriaCnh = true;
        
        // Limpar validação dos campos de CNH
        document.getElementById('cnh').classList.remove('valid', 'invalid');
        document.getElementById('categoriaCnh').classList.remove('valid', 'invalid');
        document.getElementById('cnhError').style.display = 'none';
        document.getElementById('categoriaCnhError').style.display = 'none';
        document.getElementById('cnhSuccess').style.display = 'none';
        document.getElementById('categoriaCnhSuccess').style.display = 'none';
        document.getElementById('cnhProgress').style.width = '0%';
        document.getElementById('categoriaCnhProgress').style.width = '0%';
    }
    
    // Campos de responsável legal
    const mostrarResponsavel = deveExibirResponsavelLegal();
    
    if (mostrarResponsavel) {
        responsavelFields.classList.add('show');
        fieldStatus.responsavelLegal = false;
        
        // Validar automaticamente se já estiver preenchido
        const responsavelValue = document.getElementById('responsavelLegal').value.trim();
        if (responsavelValue && patterns.responsavelLegal.test(responsavelValue)) {
            document.getElementById('responsavelLegal').classList.remove('invalid');
            document.getElementById('responsavelLegal').classList.add('valid');
            document.getElementById('responsavelLegalError').style.display = 'none';
            document.getElementById('responsavelLegalSuccess').style.display = 'block';
            document.getElementById('responsavelLegalProgress').style.width = '100%';
            fieldStatus.responsavelLegal = true;
        }
    } else {
        responsavelFields.classList.remove('show');
        fieldStatus.responsavelLegal = true;
        
        // Limpar validação do campo de responsável
        document.getElementById('responsavelLegal').classList.remove('valid', 'invalid');
        document.getElementById('responsavelLegalError').style.display = 'none';
        document.getElementById('responsavelLegalSuccess').style.display = 'none';
        document.getElementById('responsavelLegalProgress').style.width = '0%';
    }
    
    verificarFormulario();
}

// Mensagens de erro específicas
function getMensagemErro(campoId) {
    const mensagens = {
        nomeCompleto: 'Digite pelo menos 2 palavras (apenas letras, acentos e espaços)',
        cpf: 'CPF inválido. Formato esperado: 000.000.000-00',
        rg: 'RG inválido. Formato esperado: XX.XXX.XXX-X',
        dataNascimento: 'Data inválida ou idade menor que 16 anos. Formato: DD/MM/AAAA',
        email: 'Email inválido. Exemplo: seu@email.com',
        telefone: 'Telefone inválido. Formato: (00) 0000-0000 ou (00) 00000-0000',
        cep: 'CEP inválido. Formato: 00000-000',
        numeroCasa: 'Número da casa inválido',
        senha: 'Senha fraca. Mínimo 10 caracteres com letras maiúsculas, minúsculas, números e símbolos',
        confirmacaoSenha: 'As senhas não coincidem',
        placaVeiculo: 'Placa inválida. Formatos aceitos: ABC-1234 ou ABC1D23',
        pisPasep: 'PIS/PASEP inválido. Formato: XXX.XXXXX.XX-X',
        cnh: 'CNH inválida. Deve conter 11 dígitos',
        responsavelLegal: 'Digite pelo menos 2 palavras (apenas letras, acentos e espaços)'
    };
    
    return mensagens[campoId] || 'Campo inválido';
}

// Verificar se o formulário está pronto para envio
function verificarFormulario() {
    const todosValidos = Object.keys(fieldStatus).every(campoId => {
        // Campos opcionais sempre são considerados válidos
        const camposOpcionais = ['whatsapp', 'placaVeiculo', 'pisPasep'];
        if (camposOpcionais.includes(campoId)) return true;
        
        // Campos condicionais: só verificar se são obrigatórios no momento
        if (campoId === 'cnh' || campoId === 'categoriaCnh') {
            return !cnhFields.classList.contains('show') || fieldStatus[campoId];
        }
        
        if (campoId === 'responsavelLegal') {
            return !responsavelFields.classList.contains('show') || fieldStatus[campoId];
        }
        
        // Campos base obrigatórios
        return fieldStatus[campoId];
    });
    
    submitBtn.disabled = !todosValidos;
}

// Validar formulário completo antes do envio
function validarFormularioCompleto() {
    // Primeiro, atualizar os campos condicionais para garantir que o estado está correto
    atualizarCamposCondicionais();
    
    // Validar todos os campos obrigatórios base
    const camposObrigatoriosBase = [
        'nomeCompleto', 'cpf', 'rg', 'dataNascimento', 'email', 
        'telefone', 'cep', 'numeroCasa', 'senha', 'confirmacaoSenha'
    ];
    
    let formularioValido = true;
    
    // Validar campos base obrigatórios
    camposObrigatoriosBase.forEach(campoId => {
        const campo = document.getElementById(campoId);
        const valor = campo.value.trim();
        
        if (valor === '') {
            campo.classList.add('invalid');
            document.getElementById(campoId + 'Error').textContent = 'Este campo é obrigatório';
            document.getElementById(campoId + 'Error').style.display = 'block';
            fieldStatus[campoId] = false;
            formularioValido = false;
        } else if (!fieldStatus[campoId]) {
            formularioValido = false;
        }
    });
    
    // Validar campos condicionais se estiverem visíveis
    if (cnhFields.classList.contains('show')) {
        const cnhValor = document.getElementById('cnh').value.trim();
        const categoriaValor = document.getElementById('categoriaCnh').value;
        
        if (cnhValor === '') {
            document.getElementById('cnh').classList.add('invalid');
            document.getElementById('cnhError').textContent = 'Este campo é obrigatório';
            document.getElementById('cnhError').style.display = 'block';
            fieldStatus.cnh = false;
            formularioValido = false;
        }
        
        if (categoriaValor === '') {
            document.getElementById('categoriaCnh').classList.add('invalid');
            document.getElementById('categoriaCnhError').textContent = 'Este campo é obrigatório';
            document.getElementById('categoriaCnhError').style.display = 'block';
            fieldStatus.categoriaCnh = false;
            formularioValido = false;
        }
    }
    
    // Validar responsável legal apenas se for menor de idade
    if (responsavelFields.classList.contains('show')) {
        const responsavelValor = document.getElementById('responsavelLegal').value.trim();
        
        if (responsavelValor === '') {
            document.getElementById('responsavelLegal').classList.add('invalid');
            document.getElementById('responsavelLegalError').textContent = 'Este campo é obrigatório para menores de 18 anos';
            document.getElementById('responsavelLegalError').style.display = 'block';
            fieldStatus.responsavelLegal = false;
            formularioValido = false;
        } else if (!patterns.responsavelLegal.test(responsavelValor)) {
            document.getElementById('responsavelLegal').classList.add('invalid');
            document.getElementById('responsavelLegalError').textContent = 'Nome do responsável inválido';
            document.getElementById('responsavelLegalError').style.display = 'block';
            fieldStatus.responsavelLegal = false;
            formularioValido = false;
        }
    }
    
    // Verificar se todos os campos obrigatórios estão válidos
    const todosCamposObrigatoriosValidos = Object.keys(fieldStatus).every(campoId => {
        // Campos opcionais sempre são considerados válidos
        const camposOpcionais = ['whatsapp', 'placaVeiculo', 'pisPasep'];
        if (camposOpcionais.includes(campoId)) return true;
        
        // Campos condicionais: só verificar se são obrigatórios no momento
        if (campoId === 'cnh' || campoId === 'categoriaCnh') {
            return !cnhFields.classList.contains('show') || fieldStatus[campoId];
        }
        
        if (campoId === 'responsavelLegal') {
            return !responsavelFields.classList.contains('show') || fieldStatus[campoId];
        }
        
        // Campos base obrigatórios
        return fieldStatus[campoId];
    });
    
    verificarFormulario();
    return formularioValido && todosCamposObrigatoriosValidos;
}

// Resetar validações quando o formulário for resetado
function resetarValidacoes() {
    Object.keys(fieldStatus).forEach(campoId => {
        if (campoId !== 'whatsapp' && campoId !== 'placaVeiculo' && campoId !== 'pisPasep') {
            fieldStatus[campoId] = false;
        }
        
        const campo = document.getElementById(campoId);
        if (campo) {
            campo.classList.remove('valid', 'invalid', 'warning');
            document.getElementById(campoId + 'Error').style.display = 'none';
            document.getElementById(campoId + 'Success').style.display = 'none';
            document.getElementById(campoId + 'Progress').style.width = '0%';
        }
    });
    
    // Resetar campos condicionais
    cnhFields.classList.remove('show');
    responsavelFields.classList.remove('show');
    possuiVeiculoCheckbox.checked = false;
    
    // Resetar força da senha
    document.getElementById('passwordStrengthBar').className = 'password-strength-bar';
    document.getElementById('passwordStrengthBar').style.width = '0%';
    
    submitBtn.disabled = true;
}