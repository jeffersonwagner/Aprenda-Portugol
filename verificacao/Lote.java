import br.univali.portugol.nucleo.ErroCompilacao;
import br.univali.portugol.nucleo.Portugol;
import br.univali.portugol.nucleo.analise.ResultadoAnalise;
import br.univali.portugol.nucleo.asa.TipoDado;
import br.univali.portugol.nucleo.execucao.ObservadorExecucaoBasico;
import br.univali.portugol.nucleo.execucao.ResultadoExecucao;
import br.univali.portugol.nucleo.execucao.es.Armazenador;
import br.univali.portugol.nucleo.execucao.es.Entrada;
import br.univali.portugol.nucleo.execucao.es.Saida;
import br.univali.portugol.nucleo.mensagens.AvisoAnalise;
import br.univali.portugol.nucleo.mensagens.ErroAnalise;
import br.univali.portugol.nucleo.programa.Estado;
import br.univali.portugol.nucleo.programa.Programa;
import java.nio.charset.StandardCharsets;
import java.nio.file.DirectoryStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Roda uma pasta de programas .por no núcleo oficial do Portugol Studio e grava
 * uma linha JSON por programa, com a saída e as entradas que ele leu.
 *
 * Uso: Lote PASTA SAIDA PARTE TOTAL (PARTE e TOTAL dividem a pasta entre processos)
 *
 * As entradas vêm de NOME.in, uma lista JSON de textos. Sem esse arquivo, cada
 * leitura recebe um valor fixo do tipo pedido.
 */
public class Lote {
  private static final int[] INTEIROS = {7, 3, 10, 4, 0, -1};
  private static final String[] REAIS = {"7.5", "3.0", "10.25"};
  private static final int MAX_LEITURAS = 40;
  private static final int SEGUNDOS = 20;
  private static final int MAX_SAIDA = 200000;

  public static void main(String[] args) throws Exception {
    java.util.logging.LogManager.getLogManager().reset();
    int parte = Integer.parseInt(args[2]);
    int total = Integer.parseInt(args[3]);
    List<Path> arquivos = new ArrayList<>();
    try (DirectoryStream<Path> pasta = Files.newDirectoryStream(Paths.get(args[0]), "*.por")) {
      for (Path arquivo : pasta) arquivos.add(arquivo);
    }
    Collections.sort(arquivos);
    StringBuilder linhas = new StringBuilder();
    for (int i = parte; i < arquivos.size(); i += total) {
      linhas.append(roda(arquivos.get(i))).append("\n");
    }
    Files.write(Paths.get(args[1]), linhas.toString().getBytes(StandardCharsets.UTF_8));
    System.exit(0);
  }

  private static JSONObject roda(Path arquivo) throws Exception {
    String nome = arquivo.getFileName().toString().replaceAll("\\.por$", "");
    String codigo = le(arquivo).replace("\r\n", "\n").replace("/*${cursor}*/", "");
    JSONObject resultado = new JSONObject().put("nome", nome);
    try {
      Programa programa = Portugol.compilarParaExecucao(
          codigo,
          System.getProperty("java.class.path"),
          System.getProperty("java.home") + "/bin/javac");
      mensagens(programa.getResultadoAnalise(), resultado);
      Console console = new Console();
      Teclado teclado = new Teclado(entradas(arquivo.resolveSibling(nome + ".in")));
      programa.setSaida(console);
      programa.setEntrada(teclado);
      programa.setDiretorioTrabalho(arquivo.toAbsolutePath().getParent().toFile());

      CountDownLatch fim = new CountDownLatch(1);
      ResultadoExecucao[] execucao = {null};
      programa.adicionarObservadorExecucao(new ObservadorExecucaoBasico() {
        @Override
        public void execucaoEncerrada(Programa p, ResultadoExecucao r) {
          execucao[0] = r;
          fim.countDown();
        }
      });
      programa.executar(new String[0], Estado.BREAK_POINT);
      if (!fim.await(SEGUNDOS, TimeUnit.SECONDS)) {
        resultado.put("timeout", true);
        programa.interromper();
        fim.await(2, TimeUnit.SECONDS);
      }

      String saida = console.texto.toString();
      resultado.put("saida", saida.substring(0, Math.min(saida.length(), MAX_SAIDA)));
      resultado.put("lidos", teclado.lidos);
      if (execucao[0] != null && execucao[0].getErro() != null) {
        resultado.put("erroExecucao", execucao[0].getErro().getMensagem());
      }
    } catch (ErroCompilacao erro) {
      mensagens(erro.getResultadoAnalise(), resultado);
      resultado.put("naoCompila", true);
    } catch (Throwable falha) {
      resultado.put("falha", falha.toString());
    }
    return resultado;
  }

  private static String le(Path arquivo) throws Exception {
    return new String(Files.readAllBytes(arquivo), StandardCharsets.UTF_8);
  }

  private static List<String> entradas(Path arquivo) throws Exception {
    if (!Files.exists(arquivo)) return null;
    List<String> valores = new ArrayList<>();
    for (Object valor : new JSONArray(le(arquivo))) valores.add((String) valor);
    return valores;
  }

  private static void mensagens(ResultadoAnalise analise, JSONObject resultado) {
    JSONArray erros = new JSONArray();
    for (Object erro : analise.getErros()) {
      String tipo = erro.getClass().getSimpleName();
      String mensagem;
      try {
        mensagem = ((ErroAnalise) erro).getMensagem();
      } catch (RuntimeException semMensagem) {
        mensagem = tipo;
      }
      erros.put(tipo + ": " + mensagem);
    }
    resultado.put("erros", erros);
    JSONArray avisos = new JSONArray();
    for (Object aviso : analise.getAvisos()) avisos.put(((AvisoAnalise) aviso).getMensagem());
    if (avisos.length() > 0) resultado.put("avisos", avisos);
  }

  /** Guarda o que o programa escreve, como o console do Portugol Studio mostraria. */
  private static class Console implements Saida {
    final StringBuffer texto = new StringBuffer();

    @Override public void limpar() { texto.setLength(0); }
    @Override public void escrever(String valor) { texto.append(valor); }
    @Override public void escrever(boolean valor) { texto.append(valor ? "verdadeiro" : "falso"); }
    @Override public void escrever(int valor) { texto.append(valor); }
    @Override public void escrever(double valor) { texto.append(valor); }
    @Override public void escrever(char valor) { texto.append(valor); }
  }

  /** Responde às leituras e encerra o programa quando as entradas acabam. */
  private static class Teclado implements Entrada {
    final JSONArray lidos = new JSONArray();
    private final List<String> entradas;
    private int inteiros = 0;
    private int reais = 0;

    Teclado(List<String> entradas) {
      this.entradas = entradas;
    }

    @Override
    public void solicitaEntrada(TipoDado tipo, Armazenador armazenador) {
      int limite = entradas == null ? MAX_LEITURAS : entradas.size();
      if (lidos.length() >= limite) {
        armazenador.cancelarLeitura();
        return;
      }
      String texto = entradas == null ? valorFixo(tipo) : entradas.get(lidos.length());
      lidos.put(texto);
      try {
        armazenador.setValor(converte(tipo, texto));
      } catch (Exception invalido) {
        armazenador.cancelarLeitura();
      }
    }

    private String valorFixo(TipoDado tipo) {
      switch (tipo) {
        case INTEIRO: return String.valueOf(INTEIROS[inteiros++ % INTEIROS.length]);
        case REAL: return REAIS[reais++ % REAIS.length];
        case CADEIA: return "texto";
        case CARACTER: return "a";
        default: return "verdadeiro";
      }
    }

    private static Object converte(TipoDado tipo, String texto) {
      switch (tipo) {
        case INTEIRO: return Integer.parseInt(texto);
        case REAL: return Double.parseDouble(texto);
        case CARACTER: return texto.charAt(0);
        case LOGICO: return texto.equals("verdadeiro") ? (Object) true : texto.equals("falso") ? (Object) false : null;
        default: return texto;
      }
    }
  }
}
